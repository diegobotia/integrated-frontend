import { ApiError, apiClient, tokenStorage } from "@/shared/services/httpClient";
import { supabase } from "@/shared/lib/supabase/client";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface BackendAuthMeProfile {
  id: string;
  role?: string | null;
  roleNombre?: string | null;
  name?: string | null;
  email?: string | null;
}

export async function getInfoByUserId(
  userId: string,
): Promise<{ role: string | null; name: string | null; esta_activo: boolean } | null> {
  // Log current stored token and Supabase session for debugging
  // eslint-disable-next-line no-console
  console.debug('getInfoByUserId: tokenStorage jwt =', tokenStorage.get())
  // eslint-disable-next-line no-console
  supabase.auth.getSession().then(s => console.debug('getInfoByUserId: supabase session =', s)).catch(() => {})

  const { data, error } = await supabase
    .schema("core")
    .from("profiles")
    .select("role:roles(nombre), name, esta_activo")
    .eq("id", userId)
    .single();

  if (error) {
    return null;
  }

  const roleRow = Array.isArray(data?.role) ? data.role[0] : data?.role;
  return {
    role: roleRow?.nombre ?? null,
    name: data?.name ?? null,
    esta_activo: data?.esta_activo ?? true,
  };
}

function isInvalidRefreshToken(error: { message?: string } | null | undefined): boolean {
  const message = error?.message?.toLowerCase() ?? "";
  return message.includes("invalid refresh token") || message.includes("refresh token not found");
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
   * Authenticates the user against Supabase and persists the access token.
   * Throws ApiError (with `.message`) when credentials are invalid.
   */
  async login(credentials: LoginRequest): Promise<string> {
    const { data, error } = await supabase.auth.signInWithPassword(credentials);

    if (error) {
      throw new ApiError(
        401,
        "/supabase/auth/sign-in-with-password",
        "POST",
        "Correo o contraseña inválidos",
      );
    }

    const token = data.session?.access_token;
    if (!token) {
      throw new ApiError(
        500,
        "/supabase/auth/sign-in-with-password",
        "POST",
        "No se pudo crear la sesión de usuario",
      );
    }

    tokenStorage.set(token);
    return token;
  },

  /** Fetches user information for a user id from core.profiles. */
  getInfoByUserId,

  /** Resolves authenticated staff profile id from backend `/api/v1/auth/me`. */
  getCurrentUserProfileFromBackend,

  /** Restores the current Supabase session token, if any. */
  async getSessionToken(): Promise<string | null> {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      if (isInvalidRefreshToken(error)) {
        await supabase.auth.signOut({ scope: "local" });
      }
      tokenStorage.remove();
      return null;
    }

    const token = data.session?.access_token ?? null;
    
    if (token) {
      tokenStorage.set(token);
    } else {
      tokenStorage.remove();
    }
    return token;
  },

  /** Subscribes to auth updates so local token stays in sync (sign-in, refresh, sign-out). */
  onAuthStateChange(onTokenChange: (token: string | null) => void): () => void {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const token = session?.access_token ?? null;
      if (token) {
        tokenStorage.set(token);
      } else {
        tokenStorage.remove();
      }
      onTokenChange(token);
    });

    return () => subscription.unsubscribe();
  },

  /** Removes the JWT from storage. */
  async logout(): Promise<void> {
    await supabase.auth.signOut();
    tokenStorage.remove();
  },
};
