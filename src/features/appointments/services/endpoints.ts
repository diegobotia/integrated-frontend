export const APPOINTMENTS_API_URL =
  process.env.NEXT_PUBLIC_APPOINTMENTS_API_URL ??
  process.env.NEXT_PUBLIC_BILLING_API_URL ??
  "";

export const APPOINTMENTS_ENDPOINTS = {
  createBloqueo: "/api/v1/admin/appointments/bloqueo",
  list: "/api/v1/appointments",
  lifecycle: {
    confirm: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/confirm`,
    checkIn: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/check-in`,
    noShow: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/no-show`,
    complete: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/complete`,
    cancel: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/cancel`,
    reschedule: (appointmentId: string) =>
      `/api/v1/appointments/${appointmentId}/reschedule`,
  },
  adminSchedulePlans: {
    update: (planId: string) => `/api/v1/admin/schedule-plans/${planId}`,
    unpublish: (planId: string) => `/api/v1/admin/schedule-plans/${planId}/unpublish`,
    deleteSlot: (planId: string, slotId: string) =>
      `/api/v1/admin/schedule-plans/${planId}/slots/${slotId}`,
    deleteBlock: (planId: string, blockId: string) =>
      `/api/v1/admin/schedule-plans/${planId}/blocks/${blockId}`,
  },
  catalogs: {
    specialties: "/api/v1/catalogs/specialties",
  },
} as const;
