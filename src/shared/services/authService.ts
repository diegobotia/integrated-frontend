import { ApiError, axiosClient, tokenStorage } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  id: string;
  name: string;
  email: string;
  role: string;
  passwordChangeRequired: boolean;
  estaActivo: boolean;
  expiresIn: number;
}

export interface ProfileResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  passwordChangeRequired: boolean;
  estaActivo: boolean;
}

export interface ChangePasswordRequest {
  password: string;
  confirmPassword: string;
}

// ─── Auth Helpers ──────────────────────────────────────────────────────────────

export async function getInfoByUserId(
  _userId: string,
): Promise<{ id: string | null; role: string | null; name: string | null; esta_activo: boolean; password_change_required: boolean } | null> {
  // With the new backend, we resolve via GET /api/v1/auth/me using the stored token.
  return getProfile();
}

export async function getProfile(): Promise<{
  id: string | null;
  role: string | null;
  name: string | null;
  esta_activo: boolean;
  password_change_required: boolean;
} | null> {
  try {
    const response = await axiosClient.get<ProfileResponse>(ENDPOINTS.auth.me);
    const data = response.data;

    if (!data.estaActivo) {
      return {
        id: data.id ?? null,
        role: data.role ?? null,
        name: data.name ?? null,
        esta_activo: false,
        password_change_required: data.passwordChangeRequired,
      };
    }

    return {
      id: data.id ?? null,
      role: data.role ?? null,
      name: data.name ?? null,
      esta_activo: data.estaActivo,
      password_change_required: data.passwordChangeRequired,
    };
  } catch {
    return null;
  }
}

async function getCurrentUserProfileFromBackend(): Promise<BackendAuthMeProfile | null> {
  try {
    const response = await apiClient<Partial<BackendAuthMeProfile>>("/api/v1/auth/me");
    const id = typeof response.data?.id === "string" ? response.data.id.trim() : "";
    if (!id) {
      return null;
    }

    return {
      id,
      role: response.data?.role ?? null,
      roleNombre: response.data?.roleNombre ?? null,
      name: response.data?.name ?? null,
      email: response.data?.email ?? null,
    };
  } catch {
    return null;
  }
}

// ─── Auth Service ─────────────────────────────────────────────────────────────

export const authService = {
  /**
   * Authenticates the user against the REST API and persists both access
   * and refresh tokens.
   * Throws ApiError (with `.message`) when credentials are invalid.
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await axiosClient.post<AuthResponse>(
        ENDPOINTS.auth.login,
        credentials,
      );
      const data = response.data;

      tokenStorage.set(data.accessToken);
      tokenStorage.setRefreshToken(data.refreshToken);

      return data;
    } catch (error: any) {
      if (error instanceof ApiError) throw error;
      const status = error?.response?.status ?? 500;
      if (status === 401) {
        throw new ApiError(401, "Correo o contraseña inválidos");
      }
      if (status === 403) {
        throw new ApiError(403, "Tu cuenta ha sido desactivada. Contacta al administrador.");
      }
      throw new ApiError(status, error?.response?.data?.message ?? "Ocurrió un error inesperado");
    }
  },

  /** Fetches user profile for the currently authenticated user via GET /api/v1/auth/me. */
  getInfoByUserId,
  getProfile,

  /** Restores the current session by validating the stored token via GET /api/v1/auth/me. */
  async getSessionToken(): Promise<string | null> {
    const token = tokenStorage.get();
    if (!token) return null;

    try {
      await axiosClient.get<ProfileResponse>(ENDPOINTS.auth.me);
      return token;
    } catch (error: any) {
      const status = error?.response?.status ?? error?.status;

      if (status === 401) {
        // Try refresh
        const refreshToken = tokenStorage.getRefreshToken();
        if (refreshToken) {
          try {
            const response = await axiosClient.post<{
              accessToken: string;
              refreshToken: string;
              expiresIn: number;
            }>(ENDPOINTS.auth.refresh, { refreshToken });
            const { accessToken, refreshToken: newRefresh } = response.data;
            tokenStorage.set(accessToken);
            if (newRefresh) tokenStorage.setRefreshToken(newRefresh);
            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("auth-token-changed", { detail: accessToken }));
            }
            return accessToken;
          } catch {
            tokenStorage.remove();
            return null;
          }
        }
        tokenStorage.remove();
        return null;
      }

      // For network errors or server errors, keep token and return it
      return token;
    }
  },

  /** Proactively refreshes the session using the stored refresh token. */
  async refreshSession(): Promise<string | null> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      tokenStorage.remove();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-logout"));
      }
      return null;
    }
    try {
      const response = await axiosClient.post<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
      }>(ENDPOINTS.auth.refresh, { refreshToken });
      const { accessToken, refreshToken: newRefresh } = response.data;
      tokenStorage.set(accessToken);
      if (newRefresh) tokenStorage.setRefreshToken(newRefresh);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("auth-token-changed", { detail: accessToken }));
      }
      return accessToken;
    } catch {
      tokenStorage.remove();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-logout"));
      }
      return null;
    }
  },

  /**
   * Subscribes to auth state changes.
   * Listens for 'auth-logout' (refresh failed) and 'auth-token-changed' (refresh succeeded).
   */
  onAuthStateChange(onTokenChange: (token: string | null) => void): () => void {
    const logoutHandler = () => onTokenChange(null);
    const tokenChangedHandler = (e: Event) => {
      onTokenChange((e as CustomEvent).detail);
    };
    if (typeof window !== "undefined") {
      window.addEventListener("auth-logout", logoutHandler);
      window.addEventListener("auth-token-changed", tokenChangedHandler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("auth-logout", logoutHandler);
        window.removeEventListener("auth-token-changed", tokenChangedHandler);
      }
    };
  },

  /** Calls POST /api/v1/auth/logout to revoke refresh tokens, then clears storage. */
  async logout(): Promise<void> {
    try {
      await axiosClient.post(ENDPOINTS.auth.logout);
    } catch {
      // Ignore errors on logout (e.g. token already expired)
    } finally {
      tokenStorage.remove();
    }
  },

  /**
   * Changes the current user's password via PUT /api/v1/auth/change-password.
   * Backend validates that password and confirmPassword match.
   */
  async changePassword(request: ChangePasswordRequest): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.auth.changePassword, request);
    } catch (error: any) {
      if (error instanceof ApiError) throw error;
      const status = error?.response?.status ?? 500;
      const message = error?.response?.data?.message ?? "No se pudo cambiar la contraseña";
      throw new ApiError(status, message);
    }
  },
};
