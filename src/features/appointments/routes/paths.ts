export const appPaths = {
  doctor: {
    agendaDay: '/appointments/doctor/agenda/day',
    agendaMonth: '/appointments/doctor/agenda/month',
    workSchedule: '/appointments/doctor/schedule',
  },
  admin: {
    pqrsHistory: '/appointments/admin/pqrs-history',
    schedules: '/appointments/admin/schedules',
  },
  advisor: {
    customAppointment: '/appointments/advisor/custom-appointment',
  },
} as const
