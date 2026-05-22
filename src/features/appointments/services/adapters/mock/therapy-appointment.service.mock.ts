import {
  therapyCreateResultMock,
  therapyPatientsMock,
  therapyProfessionalsMock,
  therapySlotsMock,
} from '@/features/appointments/mocks/therapy-appointment.mock'
import type { TherapyAppointmentService } from '@/features/appointments/services/contracts/therapy-appointment-service'
import type {
  TherapyAppointmentCreatePayload,
  TherapyAppointmentCreateResult,
  TherapyPatientRecord,
  TherapyPatientSearchFormData,
  TherapyProfessionalOption,
  TherapySlotOption,
} from '@/features/appointments/types/therapy-appointment'

const MOCK_LATENCY_MS = 220

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

export class MockTherapyAppointmentService implements TherapyAppointmentService {
  async findPatientByDocument(
    input: TherapyPatientSearchFormData,
  ): Promise<TherapyPatientRecord | null> {
    await sleep(MOCK_LATENCY_MS)

    const documentType = input.documentType.trim()
    const documentNumber = input.documentNumber.trim()
    if (!documentType || !documentNumber) {
      throw new Error('Tipo y numero de documento son obligatorios.')
    }

    return (
      therapyPatientsMock.find(
        (record) =>
          record.documentType === documentType &&
          record.documentNumber === documentNumber,
      ) ?? null
    )
  }

  async getAvailableProfessionals(input: {
    therapyType: string
    venue: string
  }): Promise<TherapyProfessionalOption[]> {
    await sleep(MOCK_LATENCY_MS)

    if (!input.therapyType.trim() || !input.venue.trim()) {
      return []
    }

    return therapyProfessionalsMock.filter(
      (professional) =>
        professional.therapyTypes.includes(input.therapyType) &&
        professional.venues.includes(input.venue),
    )
  }

  async getAvailableTherapySlots(input: {
    professionalId: string
    therapyType: string
    venue: string
    startDate?: string
  }): Promise<TherapySlotOption[]> {
    await sleep(MOCK_LATENCY_MS)

    if (!input.professionalId.trim()) {
      throw new Error('Debes seleccionar un profesional.')
    }
    if (!input.therapyType.trim() || !input.venue.trim()) {
      throw new Error('Tipo de terapia y sede son obligatorios.')
    }

    return therapySlotsMock
      .filter((slot) => {
        if (slot.professionalId !== input.professionalId) {
          return false
        }
        if (slot.therapyType !== input.therapyType || slot.venue !== input.venue) {
          return false
        }
        if (input.startDate && slot.date < input.startDate) {
          return false
        }
        return true
      })
      .sort((a, b) =>
        `${a.date}-${a.time}`.localeCompare(`${b.date}-${b.time}`),
      )
  }

  async createTherapyAppointment(
    payload: TherapyAppointmentCreatePayload,
  ): Promise<TherapyAppointmentCreateResult> {
    await sleep(MOCK_LATENCY_MS + 200)

    if (!payload.patientFullName.trim()) {
      throw new Error('El nombre del paciente es obligatorio.')
    }
    if (!payload.professionalId.trim()) {
      throw new Error('Debes seleccionar un profesional.')
    }
    if (payload.sessions.length === 0 || payload.totalSessions <= 0) {
      throw new Error('Debes programar al menos una terapia.')
    }

    const professional = therapyProfessionalsMock.find(
      (item) => item.id === payload.professionalId,
    )
    if (!professional) {
      throw new Error('No se encontró el profesional seleccionado.')
    }

    // TODO: Backend migration - map this method to
    // POST /api/v1/appointments
    // TODO: Include Bearer token from auth context and map API errors.
    return {
      appointmentId: `th-appt-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...therapyCreateResultMock,
      summary: {
        patientFullName: payload.patientFullName,
        therapyType: payload.therapyType,
        venue: payload.venue,
        professionalName: professional.fullName,
        totalSessions: payload.totalSessions,
        sessions: payload.sessions.map((session, index) => ({
          sessionNumber: index + 1,
          professionalId: payload.professionalId,
          professionalName: professional.fullName,
          date: session.date,
          time: session.time,
        })),
      },
    }
  }
}

// TODO: Backend migration - map read methods to:
// GET /api/v1/catalogs/appointment-service-types
// GET /api/v1/doctors
// GET /api/v1/schedules/doctors/{doctorId}/availability
export const mockTherapyAppointmentService = new MockTherapyAppointmentService()
