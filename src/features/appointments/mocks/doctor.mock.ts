import type { AgendaDay, MonthDaySummary, WorkSchedule } from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

export const doctorAgendaDayMock: AgendaDay = {
  date: '2026-11-01',
  appointments: [
    {
      id: 'appt-01',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-01',
        fullName: 'Carla Restrepo',
        document: '10324411',
      },
      date: '2026-11-01',
      startTime: '09:00',
      endTime: '09:30',
      appointmentType: 'Consulta',
      status: 'CANCELLED',
    },
    {
      id: 'appt-02',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-02',
        fullName: 'Jhon Valencia',
        document: '10991122',
      },
      date: '2026-11-01',
      startTime: '09:40',
      endTime: '10:10',
      appointmentType: 'Consulta',
      status: 'FINISHED',
    },
    {
      id: 'appt-03',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-03',
        fullName: 'Tatiana Gomez',
        document: '8776112',
      },
      date: '2026-11-01',
      startTime: '10:20',
      endTime: '10:50',
      appointmentType: 'Control',
      status: 'CHECKED_IN',
    },
    {
      id: 'appt-04',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-04',
        fullName: 'Brayan Ruiz',
        document: '77889966',
      },
      date: '2026-11-01',
      startTime: '11:00',
      endTime: '11:30',
      appointmentType: 'Consulta',
      status: 'COMPLETED',
    },
    {
      id: 'appt-05',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-05',
        fullName: 'Luisa Bernal',
        document: '44669911',
      },
      date: '2026-11-01',
      startTime: '11:40',
      endTime: '12:10',
      appointmentType: 'Consulta',
      status: 'CONFIRMED',
    },
    {
      id: 'appt-06',
      doctorId: 'usr-doctor-1',
      patient: {
        id: 'pat-06',
        fullName: 'Daniel Franco',
        document: '99331777',
      },
      date: '2026-11-01',
      startTime: '12:20',
      endTime: '12:50',
      appointmentType: 'Consulta',
      status: 'SCHEDULED',
    },
  ],
  therapyAppointments: [
    {
      id: 'appt-07',
      doctorId: 'usr-doctor-1',
      patient: [{
          id: 'pat-06',
          fullName: 'Daniel Franco',
          document: '99331777',
        },
        {
          id: 'pat-07',
          fullName: 'Camilo Agudelo',
          document: '55226771',
        },
      ],
      date: '2026-11-01',
      startTime: '12:20',
      endTime: '12:50',
      appointmentType: 'Terapia Fisica',
      status: 'PENDIENTE_CONFIRMACION_GRUPO',
    },
  ],
}

export const doctorMonthSummaryMock: MonthDaySummary[] = [
  { date: '2026-11-01', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-02', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-03', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-04', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-05', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-08', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-09', totalAppointments: 8, highlightedAppointments: 0 },
  { date: '2026-11-10', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-11', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-12', totalAppointments: 9, highlightedAppointments: 0 },
  { date: '2026-11-15', totalAppointments: 4, highlightedAppointments: 0 },
  { date: '2026-11-16', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-17', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-18', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-19', totalAppointments: 12, highlightedAppointments: 0 },
  { date: '2026-11-22', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-23', totalAppointments: 14, highlightedAppointments: 0 },
  { date: '2026-11-24', totalAppointments: 11, highlightedAppointments: 0 },
  { date: '2026-11-25', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-26', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-29', totalAppointments: 15, highlightedAppointments: 0 },
  { date: '2026-11-30', totalAppointments: 15, highlightedAppointments: 0 },
]

export const doctorUpcomingAppointmentsMock: AgendaAppointment[] = [
  ...doctorAgendaDayMock.appointments.slice(0, 4),
  ...doctorAgendaDayMock.therapyAppointments,
  {
    id: 'appt-07',
    doctorId: 'usr-doctor-1',
    patient: {
      id: 'pat-07',
      fullName: 'Camilo Agudelo',
      document: '55226771',
    },
    date: '2026-11-02',
    startTime: '08:00',
    endTime: '08:30',
    appointmentType: 'Consulta',
    status: 'SCHEDULED',
  },
]

export const doctorWorkScheduleMock: WorkSchedule = {
  doctorId: 'usr-doctor-1',
  month: '2026-12',
  selectedDates: [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
    '2026-12-10',
    '2026-12-11',
    '2026-12-15',
    '2026-12-16',
    '2026-12-17',
    '2026-12-18',
    '2026-12-19',
  ],
  morning: {
    fromHour: 7,
    toHour: 12,
  },
  afternoon: {
    fromHour: 13,
    toHour: 18,
  },
  appointmentDurationMinutes: 30,
}
