import type {
  TherapyAppointmentCreateResult,
  TherapyPatientRecord,
  TherapyProfessionalOption,
  TherapySlotOption,
} from '@/features/appointments/types/therapy-appointment'

export const therapyPatientsMock: TherapyPatientRecord[] = [
  {
    id: 'th-patient-01',
    documentType: 'CC',
    documentNumber: '10324411',
    personalData: {
      fullName: 'Carla Restrepo',
      birthDate: '1993-03-22',
      gender: 'FEMENINO',
      maritalStatus: 'CASADO',
      occupation: 'Analista administrativa',
      bloodType: 'O+',
      educationLevel: 'PROFESIONAL',
      socialLevel: '3',
      nationality: 'Colombiana',
      phone: '3001234567',
      address: 'Calle 30 # 45-18',
    },
  },
  {
    id: 'th-patient-02',
    documentType: 'CC',
    documentNumber: '10991122',
    personalData: {
      fullName: 'Jhon Valencia',
      birthDate: '1988-11-09',
      gender: 'MASCULINO',
      maritalStatus: 'UNION_LIBRE',
      occupation: 'Tecnico en mantenimiento',
      bloodType: 'A+',
      educationLevel: 'TECNICO',
      socialLevel: '2',
      nationality: 'Colombiana',
      phone: '3117654321',
      address: 'Carrera 70 # 52-33',
    },
  },
]

export const therapyProfessionalsMock: TherapyProfessionalOption[] = [
  {
    id: 'th-prof-01',
    fullName: 'Lic. Sandra Salazar',
    therapyTypes: ['Terapia Fisica'],
    venues: ['Sede Conquistadores'],
  },
  {
    id: 'th-prof-02',
    fullName: 'Lic. Felipe Arango',
    therapyTypes: ['Terapia Fisica', 'Terapia Ocupacional'],
    venues: ['Sede Belen', 'Sede Conquistadores'],
  },
  {
    id: 'th-prof-03',
    fullName: 'Lic. Manuela Velez',
    therapyTypes: ['Terapia Ocupacional'],
    venues: ['Sede Belen'],
  },
]

export const therapySlotsMock: TherapySlotOption[] = [
  { professionalId: 'th-prof-01', date: '2026-05-22', time: '08:00', therapyType: 'Terapia Fisica', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-01', date: '2026-05-22', time: '09:00', therapyType: 'Terapia Fisica', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-01', date: '2026-05-23', time: '07:00', therapyType: 'Terapia Fisica', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-01', date: '2026-05-24', time: '08:30', therapyType: 'Terapia Fisica', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-02', date: '2026-05-22', time: '10:00', therapyType: 'Terapia Fisica', venue: 'Sede Belen' },
  { professionalId: 'th-prof-02', date: '2026-05-22', time: '11:00', therapyType: 'Terapia Ocupacional', venue: 'Sede Belen' },
  { professionalId: 'th-prof-02', date: '2026-05-23', time: '09:30', therapyType: 'Terapia Fisica', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-02', date: '2026-05-24', time: '10:30', therapyType: 'Terapia Ocupacional', venue: 'Sede Conquistadores' },
  { professionalId: 'th-prof-03', date: '2026-05-22', time: '14:00', therapyType: 'Terapia Ocupacional', venue: 'Sede Belen' },
  { professionalId: 'th-prof-03', date: '2026-05-23', time: '15:00', therapyType: 'Terapia Ocupacional', venue: 'Sede Belen' },
  { professionalId: 'th-prof-03', date: '2026-06-02', time: '08:00', therapyType: 'Terapia Ocupacional', venue: 'Sede Belen' },
]

export const therapyCreateResultMock: Omit<TherapyAppointmentCreateResult, 'appointmentId' | 'createdAt' | 'summary'> = {
  status: 'CONFIRMED',
  message: 'Terapias agendadas correctamente.',
}
