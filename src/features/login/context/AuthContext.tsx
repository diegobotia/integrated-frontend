"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
} from "react";
import { authService } from "@/shared/services/authService";
import { tokenStorage } from "@/shared/services/httpClient";
import { isTokenValid } from "@/shared/lib/auth/jwt";

export type AuthRole = string;

const normalizeRole = (roleName: string | null): AuthRole | null => {
  if (!roleName) return null;
  return roleName.trim().toLowerCase();
};

/* ─── Rutas ─────────────────────────────────────────────────────────────────── */

const ALL_ALLOWED_PREFIXES = [
  "/billing",
  "/billing/configuration",
  "/invoice-processing",
  "/radication",
  "/admission-concept",
  "/admin/procedimientos",
  "/admin/usuarios",
  "/admin/entidades",
  "/procedimientos",
  "/hce",
  "/hce/nueva",
  "/hce/admin",
  "/hce/historias",
  "/appointments/advisor/custom-appointment",
  "/appointments/admin/schedules",
  "/appointments/admin/bloqueo",
  "/appointments/admin/pqrs-history",
  "/pacientes",
];

type RoleConfig = {
  allowedPrefixes: string[];
  defaultRoute: string;
  navUrls: string[];
};

const DEFAULT_CONFIG: RoleConfig = {
  allowedPrefixes: [],
  defaultRoute: "/billing",
  navUrls: [],
};

/**
 * Configuración centralizada por rol.
 * Agregar un rol nuevo solo requiere añadir una entrada aquí
 * y tener el rol correspondiente en la tabla `core.roles`.
 */
const ROLE_CONFIG: Record<string, Partial<RoleConfig>> = {
  administracion: {
    allowedPrefixes: ALL_ALLOWED_PREFIXES,
    defaultRoute: "/billing",
    navUrls: ALL_ALLOWED_PREFIXES,
  },
  admisiones: {
    allowedPrefixes: ["/admission-concept", "/hce", "/hce/historias"],
    defaultRoute: "/admission-concept",
    navUrls: ["/admission-concept", "/hce", "/hce/historias"],
  },
  facturacion: {
    allowedPrefixes: ALL_ALLOWED_PREFIXES.filter(
      (url) => url !== "/admin/usuarios" && url !== "/admin/entidades",
    ),
    defaultRoute: "/billing",
    navUrls: ALL_ALLOWED_PREFIXES.filter(
      (url) => url !== "/admin/usuarios" && url !== "/admin/entidades",
    ),
  },
  medico: {
    allowedPrefixes: [
      "/hce",
      "/hce/nueva",
      "/hce/historias",
      "/appointments/doctor/agenda/day",
      "/appointments/doctor/agenda/month",
      "/appointments/doctor/schedule",
    ],
    defaultRoute: "/hce",
    navUrls: [
      "/hce",
      "/hce/nueva",
      "/hce/historias",
      "/appointments/doctor/agenda/day",
      "/appointments/doctor/agenda/month",
      "/appointments/doctor/schedule",
    ],
  },
  asesor: {
    allowedPrefixes: [
      "/hce",
      "/hce/historias",
      "/appointments/advisor/custom-appointment",
    ],
    defaultRoute: "/appointments/advisor/custom-appointment",
    navUrls: [
      "/hce",
      "/hce/historias",
      "/appointments/advisor/custom-appointment",
    ],
  },
};

function getRoleConfig(role: AuthRole): RoleConfig {
  return { ...DEFAULT_CONFIG, ...ROLE_CONFIG[role] } as RoleConfig;
}

export const ROLE_ALLOWED_PREFIXES: Record<string, string[]> = {};
export const ROLE_DEFAULT_ROUTE: Record<string, string> = {};
export const ROLE_NAV_URLS: Record<string, string[]> = {};

// Pre-llenamos los exports para mantener compatibilidad con imports existentes
for (const [role, config] of Object.entries(ROLE_CONFIG)) {
  ROLE_ALLOWED_PREFIXES[role] = config.allowedPrefixes ?? [];
  ROLE_DEFAULT_ROUTE[role] = config.defaultRoute ?? "/billing";
  ROLE_NAV_URLS[role] = config.navUrls ?? [];
}

/* ─── Helpers públicos ──────────────────────────────────────────────────────── */

export function getAllowedPrefixes(role: AuthRole): string[] {
  return getRoleConfig(role).allowedPrefixes;
}

export function getDefaultRoute(role: AuthRole): string {
  return getRoleConfig(role).defaultRoute;
}

export function getNavUrls(role: AuthRole): string[] {
  return getRoleConfig(role).navUrls;
}

const SEDE_STORAGE_KEY = "sede";
const SEDE_NAME_KEY = "sedeName";
const SEDE_BARRIO_KEY = "sedeBarrio";

export const sedeStorage = {
  get: (): string | null =>
    typeof window !== "undefined" ? sessionStorage.getItem(SEDE_STORAGE_KEY) : null,
  set: (id: string, name: string, barrio: string): void => {
    sessionStorage.setItem(SEDE_STORAGE_KEY, id);
    sessionStorage.setItem(SEDE_NAME_KEY, name);
    sessionStorage.setItem(SEDE_BARRIO_KEY, barrio);
  },
  remove: (): void => {
    sessionStorage.removeItem(SEDE_STORAGE_KEY);
    sessionStorage.removeItem(SEDE_NAME_KEY);
    sessionStorage.removeItem(SEDE_BARRIO_KEY);
  },
  getName: (): string | null =>
    typeof window !== "undefined" ? sessionStorage.getItem(SEDE_NAME_KEY) : null,
  getBarrio: (): string | null =>
    typeof window !== "undefined" ? sessionStorage.getItem(SEDE_BARRIO_KEY) : null,
};

/* ─── Context ───────────────────────────────────────────────────────────────── */

interface AuthContextType {
  token: string | null;
  role: AuthRole | null;
  name: string | null;
  sedeId: string | null;
  sedeName: string | null;
  sedeBarrio: string | null;
  isRoleLoading: boolean;
  passwordChangeRequired: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearPasswordChangeRequired: () => void;
  refreshSede: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<AuthRole | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [sedeId, setSedeId] = useState<string | null>(null);
  const [sedeName, setSedeName] = useState<string | null>(null);
  const [sedeBarrio, setSedeBarrio] = useState<string | null>(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);
  const [passwordChangeRequired, setPasswordChangeRequired] = useState(false);
  const lastRoleTokenRef = useRef<string | null>(null);

  const resolveRole = useCallback(async (currentToken: string | null) => {
    if (!currentToken) {
      lastRoleTokenRef.current = null;
      setRole(null);
      setName(null);
      setIsRoleLoading(false);
      return;
    }

    if (lastRoleTokenRef.current === currentToken) {
      return;
    }

    // Only show loading screen during the initial session restoration check.
    // If we already have a session and are just refreshing the token, keep isRoleLoading false
    // to prevent unmounting the page and losing local component state.
    const isInitialLoad = !lastRoleTokenRef.current;
    if (isInitialLoad) {
      setIsRoleLoading(true);
    }

    try {
      const userInfo = await authService.getProfile();

      if (!userInfo) {
        lastRoleTokenRef.current = null;
        setRole(null);
        setName(null);
        setPasswordChangeRequired(false);
        return;
      }

      if (!userInfo.esta_activo) {
        await authService.logout();
        tokenStorage.remove();
        lastRoleTokenRef.current = null;
        setRole(null);
        setName(null);
        setPasswordChangeRequired(false);
        if (isInitialLoad) {
          setIsRoleLoading(false);
        }
        return false;
      }

      setPasswordChangeRequired(Boolean(userInfo.password_change_required));

      const nextRole = normalizeRole(userInfo.role ?? null);
      if (nextRole) {
        setRole(nextRole);
        setName(userInfo.name ?? null);
        lastRoleTokenRef.current = currentToken;
      } else {
        setRole(null);
        setName(null);
        lastRoleTokenRef.current = null;
      }
    } finally {
      if (isInitialLoad) {
        setIsRoleLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    setSedeId(sedeStorage.get());
    setSedeName(sedeStorage.getName());
    setSedeBarrio(sedeStorage.getBarrio());

    authService.getSessionToken().then((restoredToken) => {
      if (!isMounted) {
        return;
      }

      if (isTokenValid(restoredToken)) {
        setToken(restoredToken);
        void resolveRole(restoredToken);
      } else {
        tokenStorage.remove();
        setToken(null);
        setRole(null);
        setName(null);
        setIsRoleLoading(false);
      }
    });

    const unsubscribe = authService.onAuthStateChange((nextToken) => {
      if (!isMounted) {
        return;
      }
      setToken(nextToken);
      if (nextToken) {
        void resolveRole(nextToken);
      } else {
        setRole(null);
        setName(null);
        setPasswordChangeRequired(false);
        setIsRoleLoading(false);
        lastRoleTokenRef.current = null;
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const authResponse = await authService.login({ email, password });

    if (!authResponse.estaActivo) {
      await authService.logout();
      tokenStorage.remove();
      setToken(null);
      throw new Error("Tu cuenta ha sido desactivada. Contacta al administrador.");
    }

    const newToken = authResponse.accessToken;
    setToken(newToken);

    // Populate user state directly from login response — no extra /me call needed
    const nextRole = normalizeRole(authResponse.role ?? null);
    setRole(nextRole);
    setName(authResponse.name ?? null);
    setPasswordChangeRequired(authResponse.passwordChangeRequired);
    lastRoleTokenRef.current = newToken;
  };

  const logout = useCallback(() => {
    void authService.logout();
    tokenStorage.remove();
    sedeStorage.remove();
    setToken(null);
    setRole(null);
    setName(null);
    setSedeId(null);
    setSedeName(null);
    setSedeBarrio(null);
    setPasswordChangeRequired(false);
    setIsRoleLoading(false);
    lastRoleTokenRef.current = null;
  }, []);

  const clearPasswordChangeRequired = useCallback(() => {
    setPasswordChangeRequired(false);
  }, []);

  const refreshSede = useCallback(() => {
    setSedeId(sedeStorage.get());
    setSedeName(sedeStorage.getName());
    setSedeBarrio(sedeStorage.getBarrio());
  }, []);

  const isAuth = !!token;

  const value: AuthContextType = {
    token,
    role,
    name,
    sedeId,
    sedeName,
    sedeBarrio,
    isRoleLoading,
    passwordChangeRequired,
    isAuthenticated: isAuth,
    login,
    logout,
    clearPasswordChangeRequired,
    refreshSede,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
