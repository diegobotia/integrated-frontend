import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/shared/lib/api/config";
import { cookieStorage } from "@/shared/lib/storage/cookieStorage";

interface CustomInternalAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

export class ApiError extends Error {
  public readonly validationErrors?: Array<{
    field: string;
    defaultMessage: string;
  }>;

  constructor(
    public readonly status: number,
    message: string,
    validationErrors?: Array<{ field: string; defaultMessage: string }>,
  ) {
    super(message);
    this.name = "ApiError";
    this.validationErrors = validationErrors;
  }
}

const TOKEN_KEY = "jwt";
const REFRESH_TOKEN_KEY = "refreshToken";

export const tokenStorage = {
  get: (): string | null => cookieStorage.getItem(TOKEN_KEY),
  set: (token: string): void => cookieStorage.setItem(TOKEN_KEY, token),
  remove: (): void => {
    cookieStorage.removeItem(TOKEN_KEY);
    cookieStorage.removeItem(REFRESH_TOKEN_KEY);
  },
  getRefreshToken: (): string | null =>
    cookieStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string): void =>
    cookieStorage.setItem(REFRESH_TOKEN_KEY, token),
};

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach Bearer token
axiosClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.get();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Queue for handling multiple requests during token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string | null) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomInternalAxiosRequestConfig | undefined;
    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    // Check if 401 and not already retrying
    if (status === 401 && !originalRequest._retry) {
      const refreshToken = tokenStorage.getRefreshToken();

      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers && token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return axiosClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      if (refreshToken) {
        originalRequest._retry = true;
        isRefreshing = true;
        try {
          const response = await axios.post(
            `${API_BASE_URL}/api/v1/auth/refresh`,
            {
              refreshToken,
            },
          );
          const { accessToken, refreshToken: newRefreshToken } = response.data;

          tokenStorage.set(accessToken);
          if (newRefreshToken) {
            tokenStorage.setRefreshToken(newRefreshToken);
          }
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("auth-token-changed", { detail: accessToken }),
            );
          }

          processQueue(null, accessToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          return axiosClient(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          tokenStorage.remove();
          // Dispatch custom event for logout/redirect
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("auth-logout"));
          }
          let message = "Sesión expirada";
          if (axios.isAxiosError(refreshError)) {
            const resData = refreshError.response?.data as Record<string, unknown> | undefined;
            if (resData && typeof resData.message === "string") {
              message = resData.message;
            }
          }
          return Promise.reject(new ApiError(401, message));
        } finally {
          isRefreshing = false;
        }
      } else {
        tokenStorage.remove();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth-logout"));
        }
        const data = error.response?.data as
          | Record<string, unknown>
          | undefined;
        const message =
          (data?.message as string) ||
          (data?.error as string) ||
          "No autorizado";
        return Promise.reject(new ApiError(401, message));
      }
    }

    // Extract default error message from Spring Boot backend
    const data = error.response?.data as Record<string, unknown> | undefined;
    const message =
      (data?.message as string) || (data?.error as string) || error.message || "Request failed";
    const apiError = new ApiError(
      status || 500,
      message,
      data?.errors as Array<{ field: string; defaultMessage: string }> | undefined,
    );
    return Promise.reject(apiError);
  },
);

// Backward compatibility wrapper for apiClient
export async function apiClient<T = unknown>(
  endpoint: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const { method = "GET", headers, body } = init;

  let requestData: unknown = undefined;
  if (body) {
    if (typeof body === "string") {
      try {
        requestData = JSON.parse(body);
      } catch {
        requestData = body;
      }
    } else {
      requestData = body;
    }
  }

  try {
    const response = await axiosClient.request({
      url: endpoint,
      method: method,
      headers: headers as Record<string, string>,
      data: requestData,
    });

    return {
      data: response.data as T,
      status: response.status,
      ok: true,
    };
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (axios.isAxiosError(error)) {
      const status = error.response?.status || 500;
      const resData = error.response?.data as Record<string, unknown> | undefined;
      const message =
        (resData?.message as string) || (resData?.error as string) || error.message || "Error de red";
      throw new ApiError(status, message);
    }
    const message = error instanceof Error ? error.message : "Error de red";
    throw new ApiError(500, message);
  }
}
