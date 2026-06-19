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
    bancos: "/api/v1/catalogos/bancos",
    mediosPago: "/api/v1/catalogos/medios-pago",
    roles: "/api/v1/catalogos/roles",
    responsabilidadesTributarias: "/api/v1/catalogos/responsabilidades-tributarias",
  },
  usuarios: {
    list: "/api/v1/usuarios",
    get: (id: string) => `/api/v1/usuarios/${id}`,
    create: "/api/v1/usuarios",
    update: (id: string) => `/api/v1/usuarios/${id}`,
    resetPassword: (id: string) => `/api/v1/usuarios/${id}/reset-password`,
    toggleActivo: (id: string) => `/api/v1/usuarios/${id}/toggle-activo`,
  },
  entidades: {
    list: "/api/v1/entidades",
    get: (id: string) => `/api/v1/entidades/${id}`,
    particular: "/api/v1/entidades/particular",
    create: "/api/v1/entidades",
    update: (id: string) => `/api/v1/entidades/${id}`,
    toggleActivo: (id: string) => `/api/v1/entidades/${id}/toggle-activo`,
  },
  serviciosSalud: {
    procedimientos: {
      list: "/api/v1/servicios-salud/procedimientos",
      get: (id: string) => `/api/v1/servicios-salud/procedimientos/${id}`,
      create: "/api/v1/servicios-salud/procedimientos",
      update: (id: string) => `/api/v1/servicios-salud/procedimientos/${id}`,
      toggleActivo: (id: string) => `/api/v1/servicios-salud/procedimientos/${id}/toggle-activo`,
      delete: (id: string) => `/api/v1/servicios-salud/procedimientos/${id}`,
    },
    catalogos: {
      cups: "/api/v1/servicios-salud/catalogos/cups",
      serviciosHabilitados: "/api/v1/servicios-salud/catalogos/servicios-habilitados",
      categoriasRips: "/api/v1/servicios-salud/catalogos/categorias-rips",
      gruposServicio: "/api/v1/servicios-salud/catalogos/grupos-servicio",
    },
    tarifas: {
      list: "/api/v1/servicios-salud/tarifas",
    },
  },
  rpa: {
    ejecuciones: "/api/v1/rpa/ejecuciones",
    ejecucionById: (id: string) => `/api/v1/rpa/ejecuciones/${id}`,
    eventosByEjecucionId: (id: string) => `/api/v1/rpa/ejecuciones/${id}/eventos`,
  },
  radicacion: {
    erps: "/api/v1/radicacion/erps",
    facturasPendientes: "/api/v1/radicacion/facturas-pendientes",
    descargarPaquetes: "/api/v1/radicacion/paquetes/descargar",
  },
  invoices: {
    list: "/api/v1/facturas",
    get: (cufe: string) => `/api/v1/facturas/${cufe}`,
    emitir: "/api/v1/facturas/emitir",
    recaudo: "/api/v1/facturas/emitir/recaudo",
    pdf: (cufe: string) => `/api/v1/facturas/pdf/${cufe}`,
    validarRips: "/api/v1/facturacion/rips/validar",
    catalogos: {
      estados: "/api/v1/catalogos/estados",
    },
  },
  pacientes: {
    list: "/api/v1/pacientes",
    buscar: "/api/v1/pacientes/buscar",
    get: (id: string) => `/api/v1/pacientes/${id}`,
    create: "/api/v1/pacientes",
    update: (id: string) => `/api/v1/pacientes/${id}`,
    contactos: (id: string) => `/api/v1/pacientes/${id}/contactos`,
  },
  cuentasMedicas: {
    list: "/api/v1/cuentas-medicas",
    cerrar: (id: string) => `/api/v1/cuentas-medicas/${id}/cerrar`,
    abiertas: "/api/v1/cuentas-medicas/abiertas",
    reutilizar: (id: string) => `/api/v1/cuentas-medicas/${id}/reutilizar`,
    firmaConsentimiento: (id: string) => `/api/v1/cuentas-medicas/${id}/firma-consentimiento`,
    asistenciaPdf: (id: string) => `/api/v1/cuentas-medicas/${id}/asistencia/pdf`,
  },
  admissions: {
    create: "/api/v1/admisiones",
    citasPaciente: (pacienteId: string) => `/api/v1/admisiones/citas-paciente/${pacienteId}`,
    firmaAsistencia: (id: string) => `/api/v1/admisiones/${id}/firma-asistencia`,
  },
  archivos: {
    upload: "/api/v1/archivos/upload",
    byId: (id: string) => `/api/v1/archivos/download/${id}`,
  },
  resoluciones: {
    list: "/api/v1/resoluciones",
    dian: "/api/v1/resoluciones/dian",
    create: "/api/v1/resoluciones",
    update: (numResolucion: string | number) => `/api/v1/resoluciones/${numResolucion}`,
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
