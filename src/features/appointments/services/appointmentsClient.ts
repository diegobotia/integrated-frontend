import { ApiError, type ApiResponse, tokenStorage } from "@/shared/services/httpClient";
import { decodeJwt } from "@/shared/lib/auth/jwt";
import { supabase } from "@/shared/lib/supabase/client";
import { APPOINTMENTS_API_URL } from "@/features/appointments/services/endpoints";

function buildHeaders(token: string | null, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return headers;
}

async function syncToken(): Promise<string | null> {
  const cookieToken = tokenStorage.get();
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
    /* fallback to cookie token */
  }
  return cookieToken;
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
  if (expiresIn <= 0) {
    return "Sesion no autorizada para este endpoint. El token esta expirado. Vuelve a iniciar sesion.";
  }
  return `Sesion no autorizada para este endpoint. Token vigente pero rechazado por backend (expiraEn=${expiresIn}s).`;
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
    const candidate = (body ?? {}) as {
      message?: string;
      error?: string;
      detail?: string;
      title?: string;
    };
    const backendMessage =
      candidate.message ??
      candidate.error ??
      candidate.detail ??
      candidate.title;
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
    return `No se pudo conectar con la API de citas (${APPOINTMENTS_API_URL}). Verifica que el backend este arriba. Detalle: ${cause.message}`;
  }
  return `No se pudo conectar con la API de citas (${APPOINTMENTS_API_URL}). Verifica que el backend este arriba.`;
}
export async function appointmentsApiClient<T = unknown>(
  endpoint: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const { headers: extraHeaders, ...rest } = init;
  const method = (rest.method ?? "GET").toUpperCase();
  const token = await syncToken();

  const request = new Request(`${APPOINTMENTS_API_URL}${endpoint}`, {
    ...rest,
    headers: buildHeaders(token, extraHeaders),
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

    const refreshedToken = await syncToken();
    if (!refreshedToken || refreshedToken === token) {
      tokenStorage.remove();
      throw error;
    }

    const retryRequest = new Request(`${APPOINTMENTS_API_URL}${endpoint}`, {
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
