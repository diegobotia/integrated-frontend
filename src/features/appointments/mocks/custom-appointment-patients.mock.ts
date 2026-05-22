import type { CustomAppointmentPatientRecord } from '@/features/appointments/types/custom-appointment'

export const customAppointmentPatientsMock: CustomAppointmentPatientRecord[] = [
  {
    documentType: 'CC',
    documentNumber: '10324411',
    personalData: {
      fullName: 'Carla Restrepo',
      birthDate: '1993-03-22',
      gender: 'FEMENINO',
      maritalStatus: 'CASADO',
      occupation: 'Analista administrativa',
      address: 'Calle 30 # 45-18',
      phone: '3001234567',
      bloodType: 'O+',
      educationLevel: 'PROFESIONAL',
      socialLevel: '3',
      nationality: 'Colombiana',
    },
  },
  {
    documentType: 'CC',
    documentNumber: '10991122',
    personalData: {
      fullName: 'Jhon Valencia',
      birthDate: '1988-11-09',
      gender: 'MASCULINO',
      maritalStatus: 'UNION_LIBRE',
      occupation: 'Tecnico en mantenimiento',
      address: 'Carrera 70 # 52-33',
      phone: '3117654321',
      bloodType: 'A+',
      educationLevel: 'TECNICO',
      socialLevel: '2',
      nationality: 'Colombiana',
    },
  },
]
