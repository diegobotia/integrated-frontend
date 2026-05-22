import { API_BASE_URL } from "@/shared/lib/api/config";
import { cookieStorage } from "@/shared/lib/storage/cookieStorage";

export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const TOKEN_KEY = "jwt";

export const tokenStorage = {
  get: (): string | null => cookieStorage.getItem(TOKEN_KEY),
  set: (token: string): void => cookieStorage.setItem(TOKEN_KEY, token),
  remove: (): void => cookieStorage.removeItem(TOKEN_KEY),
};

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = tokenStorage.get();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      tokenStorage.remove();
    }

    const message = (body as { message?: string })?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return { data: body as T, status: response.status, ok: true };
}

export async function apiClient<T = unknown>(endpoint: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const { headers: extraHeaders, ...rest } = init;

  const request = new Request(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: buildHeaders(extraHeaders),
  });

  const response = await fetch(request);
  return handleResponse<T>(response);
}