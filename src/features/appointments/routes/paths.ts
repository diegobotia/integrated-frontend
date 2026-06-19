export const appPaths = {
  doctor: {
    agendaDay: '/appointments/doctor/agenda/day',
    agendaMonth: '/appointments/doctor/agenda/month',
    workSchedule: '/appointments/doctor/schedule',
  },
  admin: {
    bloqueo: '/appointments/admin/bloqueo',
    pqrsHistory: '/appointments/admin/pqrs-history',
    schedules: '/appointments/admin/schedules',
    schedulesCreate: '/appointments/admin/schedules/create',
  },
  advisor: {
    customAppointment: '/appointments/advisor/custom-appointment',
  },
} as const
