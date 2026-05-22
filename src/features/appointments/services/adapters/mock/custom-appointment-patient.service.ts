import { customAppointmentPatientsMock } from '@/features/appointments/mocks/custom-appointment-patients.mock'
import type {
  CustomAppointmentPatientRecord,
  PatientSearchFormData,
} from '@/features/appointments/types/custom-appointment'

export function findPatientByDocument(
  searchData: PatientSearchFormData,
): CustomAppointmentPatientRecord | null {
  const normalizedDocumentNumber = searchData.documentNumber.trim()

  if (!searchData.documentType || !normalizedDocumentNumber) {
    return null
  }

  return (
    customAppointmentPatientsMock.find(
      (patient) =>
        patient.documentType === searchData.documentType &&
        patient.documentNumber === normalizedDocumentNumber,
    ) ?? null
  )
}
