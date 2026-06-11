// ─── API Base URL ────────────────────────────────────────────────────────────
// Reads from the Next.js public env variable at build time.
// Set NEXT_PUBLIC_API_URL in your .env.local file.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// ─── Endpoint Registry ───────────────────────────────────────────────────────
// Add every backend endpoint here. Use functions for parameterised routes.
export const ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
    me: "/api/v1/auth/me",
    refresh: "/api/v1/auth/refresh",
    changePassword: "/api/v1/auth/change-password",
    logout: "/api/v1/auth/logout",
  },
  sedes: {
    list: "/api/v1/sedes",
    get: (id: number) => `/api/v1/sedes/${id}`,
  },
  catalogos: {
    departamentos: "/api/v1/catalogos/departamentos",
    tiposIdentificacion: "/api/v1/catalogos/tipos-identificacion",
    generos: "/api/v1/catalogos/generos",
    estadosCivil: "/api/v1/catalogos/estados-civil",
    ocupaciones: "/api/v1/catalogos/ocupaciones",
    gruposSanguineos: "/api/v1/catalogos/grupos-sanguineos",
    escolaridades: "/api/v1/catalogos/escolaridades",
    paises: "/api/v1/catalogos/paises",
    tiposUsuario: "/api/v1/catalogos/tipos-usuario",
    zonasTerritoriales: "/api/v1/catalogos/zonas-territoriales",
    parentescos: "/api/v1/catalogos/parentescos",
    tiposRecaudo: "/api/v1/catalogos/tipos-recaudo",
    coberturasSalud: "/api/v1/catalogos/coberturas-salud",
  },
  entidades: {
    list: "/api/v1/entidades",
  },
  rpa: {
    ejecuciones: "/api/v1/rpa/ejecuciones",
    ejecucionById: (id: string) => `/api/v1/rpa/ejecuciones/${id}`,
    eventosByEjecucionId: (id: string) => `/api/v1/rpa/ejecuciones/${id}/eventos`,
  },
  invoices: {
    emitir: "/api/v1/facturas/emitir",
    recaudo: "/api/v1/facturas/emitir/recaudo",
    pdf: (numeroFactura: string) => `/api/v1/facturas/${numeroFactura}/pdf`,
  },
  admissions: {
    create: "/api/v1/admisiones",
  },
} as const;

export type Endpoints = typeof ENDPOINTS;
