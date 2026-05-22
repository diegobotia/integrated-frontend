export const appPaths = {
  doctor: {
    agendaDay: '/appointments/doctor/agenda/day',
    agendaMonth: '/appointments/doctor/agenda/month',
    workSchedule: '/appointments/doctor/schedule',
  },
  admin: {
    customAppointment: '/appointments/admin/custom-appointment',
    pqrsHistory: '/appointments/admin/pqrs-history',
    schedules: '/appointments/admin/schedules',
  },
} as const
