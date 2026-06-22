export interface PatientSearchFormData {
  documentType: string
  documentNumber: string
}

export interface PatientPersonalData {
  fullName: string
  birthDate: string
  gender: string
  maritalStatus: string
  occupation: string
  address: string
  phone: string
  bloodType: string
  educationLevel: string
  socialLevel: string
  nationality: string
}

export interface CustomAppointmentPatientRecord extends PatientSearchFormData {
  id?: string
  personalData: PatientPersonalData
}

export interface CustomAppointmentContext {
  patientId: string
  searchData: PatientSearchFormData
  patientData: PatientPersonalData
  patientFullName: string
  specialty: string
  venue: string
}

export interface AvailabilityDoctorOption {
  id: string
  fullName: string
  specialties: string[]
  venues: string[]
}

export interface AvailabilityTimeSlotRecord {
  doctorId: string
  date: string
  slots: string[]
}

export interface CustomAppointmentAvailabilitySelection {
  doctorId: string
  doctorName: string
  scheduleId: string
  date: string
  time: string
}
