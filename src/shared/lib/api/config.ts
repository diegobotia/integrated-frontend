// ─── API Base URL ────────────────────────────────────────────────────────────
// Reads from the Next.js public env variable at build time.
// Set NEXT_PUBLIC_API_URL in your .env.local file.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "";

// ─── Endpoint Registry ───────────────────────────────────────────────────────
// Add every backend endpoint here. Use functions for parameterised routes.
export const ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
  },
  rpa: {
    ejecuciones: "/api/v1/rpa/ejecuciones",
    ejecucionById: (id: string) => `/api/v1/rpa/ejecuciones/${id}`,
    eventosByEjecucionId: (id: string) => `/api/v1/rpa/ejecuciones/${id}/eventos`,
  },
  invoices: {
    emitir: "/api/v1/facturas",
    recaudo: "/api/v1/facturas/recaudo",
    pdf: (numeroFactura: string) => `/api/v1/facturas/${numeroFactura}/pdf`,
  },
  admissions: {
    create: "/api/v1/admisiones",
  },
  appointments: {
    advisor: {
      createManual: "/api/v1/appointments",
      doctors: "/api/v1/doctors",
      createAdministrative: "/api/v1/appointments/administrative",
    },
    staffPatients: {
      search: "/api/v1/staff/patients/search",
      byId: (id: string) => `/api/v1/staff/patients/${id}`,
    },
    adminSpecialists: {
      search: "/api/v1/admin/specialists",
      byId: (id: string) => `/api/v1/admin/specialists/${id}`,
    },
    adminPqrs: {
      search: "/api/v1/admin/pqrs",
      byId: (id: string) => `/api/v1/admin/pqrs/${id}`,
      updateStatus: (id: string) => `/api/v1/admin/pqrs/${id}/status`,
    },
    adminSchedulePlans: {
      create: "/api/v1/admin/schedule-plans",
      search: "/api/v1/admin/schedule-plans",
      byId: (planId: string) => `/api/v1/admin/schedule-plans/${planId}`,
      addBlock: (planId: string) => `/api/v1/admin/schedule-plans/${planId}/blocks`,
      publish: (planId: string) => `/api/v1/admin/schedule-plans/${planId}/publish`,
      bySpecialist: (specialistId: string) =>
        `/api/v1/admin/schedule-plans/specialists/${specialistId}`,
    },
    me: {
      schedule: "/api/v1/me/schedule",
    },
    schedules: {
      doctorTemplateByDay: (doctorId: string, dayOfWeek: string) =>
        `/api/v1/schedules/doctors/${doctorId}/day/${dayOfWeek}`,
      doctorTemplates: (doctorId: string) =>
        `/api/v1/schedules/doctors/${doctorId}/templates`,
      doctorAvailabilityByDate: (doctorId: string) =>
        `/api/v1/schedules/doctors/${doctorId}/availability`,
      doctorAvailabilityRange: (doctorId: string) =>
        `/api/v1/schedules/doctors/${doctorId}/availability/range`,
    },
    doctors: {
      availability: (doctorId: string) =>
        `/api/v1/doctors/${doctorId}/availability`,
    },
  },
} as const;

export type Endpoints = typeof ENDPOINTS;
