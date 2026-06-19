import type {
  AvailabilityDoctorOption,
  AvailabilityTimeSlotRecord,
} from '@/features/appointments/types/custom-appointment'

export const customAppointmentAvailabilityDoctorsMock: AvailabilityDoctorOption[] =
  [
    {
      id: 'doc-fisiatria-01',
      fullName: 'Dra. Mariana Rojas',
      specialties: ['Médico Fisiatría', 'Médico de dolor'],
      venues: ['Sede Conquistadores'],
    },
    {
      id: 'doc-dolor-02',
      fullName: 'Dr. Felipe Castaño',
      specialties: ['Médico de dolor', 'Médico laboral'],
      venues: ['Sede Belen', 'Sede Conquistadores'],
    },
    {
      id: 'doc-psiquiatria-03',
      fullName: 'Dra. Laura Díaz',
      specialties: ['Médico Psiquiatra', 'Psicología'],
      venues: ['Sede Belen'],
    },
  ]

export const customAppointmentAvailabilitySlotsMock: AvailabilityTimeSlotRecord[] =
  [
    {
      doctorId: 'doc-fisiatria-01',
      date: '2026-05-22',
      slots: ['08:00', '08:30', '09:00', '10:30'],
    },
    {
      doctorId: 'doc-fisiatria-01',
      date: '2026-05-23',
      slots: ['07:30', '09:30', '11:00'],
    },
    {
      doctorId: 'doc-fisiatria-01',
      date: '2026-06-02',
      slots: ['08:00', '08:30', '10:00'],
    },
    {
      doctorId: 'doc-fisiatria-01',
      date: '2026-06-18',
      slots: ['07:00', '09:00'],
    },
    {
      doctorId: 'doc-fisiatria-01',
      date: '2026-06-05',
      slots: ['09:00', '10:00', '13:00'],
    },
    {
      doctorId: 'doc-dolor-02',
      date: '2026-05-22',
      slots: ['13:00', '13:30', '14:30', '16:00'],
    },
    {
      doctorId: 'doc-dolor-02',
      date: '2026-05-24',
      slots: ['08:00', '09:00', '10:00'],
    },
    {
      doctorId: 'doc-dolor-02',
      date: '2026-06-05',
      slots: ['09:00', '13:00', '14:00', '15:30'],
    },
    {
      doctorId: 'doc-dolor-02',
      date: '2026-07-01',
      slots: ['09:00', '09:30', '11:00'],
    },
    {
      doctorId: 'doc-dolor-02',
      date: '2026-06-11',
      slots: ['09:30', '11:30'],
    },
    {
      doctorId: 'doc-psiquiatria-03',
      date: '2026-05-22',
      slots: ['10:00', '11:00', '12:00'],
    },
    {
      doctorId: 'doc-psiquiatria-03',
      date: '2026-06-11',
      slots: ['08:00', '09:30'],
    },
  ]
