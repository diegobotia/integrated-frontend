import { API_BASE_URL } from "@/shared/lib/api/config";
import { decodeJwt } from "@/shared/lib/auth/jwt";
import { supabase } from "@/shared/lib/supabase/client";
import { cookieStorage } from "@/shared/lib/storage/cookieStorage";

export interface ApiResponse<T> {
  data: T;
  status: number;
  ok: boolean;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
    public readonly method: string,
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

function buildHeaders(token: string | null, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    // Log token for debugging (visible in browser console).
    // In production consider removing or masking this log.
    // eslint-disable-next-line no-console
    console.debug("apiClient: attaching Authorization token:", token);
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function syncTokenFromSupabase(): Promise<string | null> {
  const cookieToken = tokenStorage.get();

  // In SSR/non-browser contexts there is no Supabase browser session to inspect.
  if (typeof window === "undefined") {
    return cookieToken;
  }

  try {
    const { data } = await supabase.auth.getSession();
    const sessionToken = data.session?.access_token ?? null;

    if (sessionToken) {
      if (sessionToken !== cookieToken) {
        tokenStorage.set(sessionToken);
      }
      return sessionToken;
    }
  } catch {
    // Keep using the cookie token if session retrieval fails.
  }

  return cookieToken;
}

function extractErrorMessage(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  const candidate = body as {
    message?: string;
    error?: string;
    detail?: string;
    title?: string;
  };

  return (
    candidate.message ??
    candidate.error ??
    candidate.detail ??
    candidate.title ??
    null
  );
}

function buildUnauthorizedMessage(): string {
  const token = tokenStorage.get();
  if (!token) {
    return "Sesion no autorizada para este endpoint. No se encontro token local; vuelve a iniciar sesion.";
  }

  const payload = decodeJwt(token);
  if (!payload) {
    return "Sesion no autorizada para este endpoint. El token local no se pudo decodificar; vuelve a iniciar sesion.";
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresIn = payload.exp - now;
  const issuer = typeof payload.iss === "string" ? payload.iss : "unknown";
  const audience = typeof payload.aud === "string" ? payload.aud : "unknown";

  if (expiresIn <= 0) {
    return `Sesion no autorizada para este endpoint. El token esta expirado (iss=${issuer}, aud=${audience}). Vuelve a iniciar sesion.`;
  }

  return `Sesion no autorizada para este endpoint. Token vigente pero rechazado por backend (iss=${issuer}, aud=${audience}, expiraEn=${expiresIn}s).`;
}

async function handleResponse<T>(
  response: Response,
  context: { endpoint: string; method: string },
): Promise<ApiResponse<T>> {
  let body: unknown;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const backendMessage = extractErrorMessage(body);
    const message =
      backendMessage ??
      (response.status === 401
        ? buildUnauthorizedMessage()
        : `Request failed with status ${response.status} (${context.method} ${context.endpoint})`);
    throw new ApiError(response.status, context.endpoint, context.method, message);
  }

  return { data: body as T, status: response.status, ok: true };
}

function toNetworkErrorMessage(cause: unknown): string {
  if (cause instanceof Error && cause.message.trim()) {
    return `No se pudo conectar con la API (${API_BASE_URL}). Verifica que el backend este arriba y que CORS permita el origen del frontend. Detalle: ${cause.message}`;
  }
  return `No se pudo conectar con la API (${API_BASE_URL}). Verifica que el backend este arriba y que CORS permita el origen del frontend.`;
}

export async function apiClient<T = unknown>(endpoint: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const { headers: extraHeaders, ...rest } = init;
  const initialToken = await syncTokenFromSupabase();
  const method = (rest.method ?? "GET").toUpperCase();

  const request = new Request(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: buildHeaders(initialToken, extraHeaders),
  });

  let response: Response;
  try {
    response = await fetch(request);
  } catch (cause) {
    throw new Error(toNetworkErrorMessage(cause));
  }

  try {
    return await handleResponse<T>(response, { endpoint, method });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }

    // One automatic retry with the freshest Supabase token.
    const refreshedToken = await syncTokenFromSupabase();
    if (!refreshedToken || refreshedToken === initialToken) {
      tokenStorage.remove();
      throw error;
    }

    const retryRequest = new Request(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers: buildHeaders(refreshedToken, extraHeaders),
    });

    let retryResponse: Response;
    try {
      retryResponse = await fetch(retryRequest);
    } catch (cause) {
      throw new Error(toNetworkErrorMessage(cause));
    }

    return handleResponse<T>(retryResponse, { endpoint, method });
  }
}