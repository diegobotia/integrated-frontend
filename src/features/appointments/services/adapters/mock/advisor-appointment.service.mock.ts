import { admissionService } from '@/shared/services/admissionService'
import {
  getAvailableDatesByDoctor,
  getAvailableDoctors,
  getAvailableTimeSlots,
} from '@/features/appointments/services/adapters/mock/custom-appointment-availability.service'
import type { AdvisorAppointmentService } from '@/features/appointments/services/contracts/advisor-appointment.service'
import {
  mapPacienteToCustomAppointmentRecord,
  mapSedeIdToVenueLabel,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type {
  AdvisorCreatedAppointment,
  AdvisorCreateManualAppointmentInput,
  AdvisorDoctorAvailabilityByDateSlot,
  AdvisorDoctorAvailabilitySlot,
  AdvisorDoctorOption,
  AdvisorDoctorScheduleDayOfWeek,
  AdvisorPatientRecord,
  AdvisorPatientSearchInput,
  AdvisorScheduleTemplate,
} from '@/features/appointments/types/advisor-appointment.model'

const MOCK_LATENCY_MS = 180

const DAY_INDEX_TO_WEEKDAY: AdvisorDoctorScheduleDayOfWeek[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
]

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

function uniqueValues(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.trim() !== ''))]
}

const DOCUMENT_TYPE_EQUIVALENCES: Array<{ codigo: string; codRips: string }> = [
  { codigo: '10', codRips: 'CN' },
  { codigo: '11', codRips: 'RC' },
  { codigo: '12', codRips: 'TI' },
  { codigo: '13', codRips: 'CC' },
  { codigo: '22', codRips: 'CE' },
  { codigo: '31', codRips: 'NI' },
  { codigo: '41', codRips: 'PA' },
  { codigo: '42', codRips: 'DE' },
  { codigo: '47', codRips: 'PE' },
  { codigo: '48', codRips: 'PT' },
]

function buildDocumentTypeCandidates(rawType: string): string[] {
  const type = rawType.trim()
  const upperType = type.toUpperCase()
  const equivalent = DOCUMENT_TYPE_EQUIVALENCES.find(
    (item) => item.codigo === type || item.codRips === upperType,
  )

  return uniqueValues([
    type,
    upperType,
    type.toLowerCase(),
    equivalent?.codigo ?? '',
    equivalent?.codRips ?? '',
  ])
}

function buildDocumentNumberCandidates(rawDocument: string): string[] {
  const document = rawDocument.trim()
  const compact = document.replace(/[\s.-]/g, '')
  const digitsOnly = document.replace(/\D/g, '')
  return uniqueValues([document, compact, digitsOnly])
}

function toWeekDay(dateIso: string): AdvisorDoctorScheduleDayOfWeek {
  const date = new Date(`${dateIso}T00:00:00`)
  return DAY_INDEX_TO_WEEKDAY[date.getDay()] ?? 'MONDAY'
}

function normalizeTimeToHHmmss(value: string): string {
  const time = value.trim()
  if (/^\d{2}:\d{2}$/.test(time)) {
    return `${time}:00`
  }
  return time
}

export class AdvisorAppointmentMockService implements AdvisorAppointmentService {
  async findPatientByDocument(
    input: AdvisorPatientSearchInput,
  ): Promise<AdvisorPatientRecord | null> {
    await sleep(MOCK_LATENCY_MS)

    const documentType = input.documentType.trim()
    const documentNumber = input.documentNumber.trim()
    if (!documentType || !documentNumber) {
      return null
    }

    const typeCandidates = buildDocumentTypeCandidates(documentType)
    const documentCandidates = buildDocumentNumberCandidates(documentNumber)

    for (const typeCandidate of typeCandidates) {
      for (const documentCandidate of documentCandidates) {
        const patients = await admissionService.getPatientByDocument(
          documentCandidate,
          typeCandidate,
        )
        const firstMatch = patients[0]
        if (firstMatch) {
          return mapPacienteToCustomAppointmentRecord(firstMatch)
        }
      }
    }

    return null
  }

  async listAvailableDoctors(input: {
    specialty?: string
    sedeId?: number
    availabilityDate?: string
  }): Promise<AdvisorDoctorOption[]> {
    await sleep(MOCK_LATENCY_MS)

    const venue = input.sedeId != null ? mapSedeIdToVenueLabel(input.sedeId) : null
    const doctorOptions = getAvailableDoctors(input.specialty, venue ?? undefined)

    return doctorOptions.map((doctor) => ({
      id: doctor.id,
      fullName: doctor.fullName,
      specialties: doctor.specialties,
    }))
  }

  async getDoctorAvailabilityRange(input: {
    doctorId: string
    sedeId: number
    from?: string
    to?: string
    startDate?: string
  }): Promise<AdvisorDoctorAvailabilitySlot[]> {
    await sleep(MOCK_LATENCY_MS)

    const fromDate = input.from ?? input.startDate ?? ''
    const toDate = input.to ?? ''

    return getAvailableDatesByDoctor(input.doctorId)
      .filter((date) => {
        if (fromDate && date < fromDate) return false
        if (toDate && date > toDate) return false
        return true
      })
      .flatMap((date) =>
        getAvailableTimeSlots(input.doctorId, date).map((time) => ({
          date,
          time: normalizeTimeToHHmmss(time),
          durationMinutes: 30,
          availableSeats: 1,
        })),
      )
  }

  async getDoctorAvailabilityByDate(input: {
    doctorId: string
    sedeId: number
    date: string
  }): Promise<AdvisorDoctorAvailabilityByDateSlot[]> {
    await sleep(MOCK_LATENCY_MS)

    return getAvailableTimeSlots(input.doctorId, input.date).map((time) => ({
      date: input.date,
      time: normalizeTimeToHHmmss(time),
      durationMinutes: 30,
    }))
  }

  async getDoctorScheduleByDay(input: {
    doctorId: string
    sedeId: number
    dayOfWeek: AdvisorDoctorScheduleDayOfWeek
  }): Promise<AdvisorScheduleTemplate> {
    await sleep(MOCK_LATENCY_MS)

    return {
      id: `mock-schedule-${input.doctorId}-${input.sedeId}-${input.dayOfWeek}`,
      doctorId: input.doctorId,
      sedeId: input.sedeId,
      specialty: 'Médico Fisiatría',
      dayOfWeek: input.dayOfWeek,
      startTime: '07:00:00',
      endTime: '17:00:00',
      slotDurationMinutes: 30,
      maxPatientsPerSlot: 1,
      active: true,
    }
  }

  async listDoctorScheduleTemplates(input: {
    doctorId: string
    sedeId: number
  }): Promise<AdvisorScheduleTemplate[]> {
    await sleep(MOCK_LATENCY_MS)

    const weekdays: AdvisorDoctorScheduleDayOfWeek[] = [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
    ]

    return weekdays.map((dayOfWeek) => ({
      id: `mock-schedule-${input.doctorId}-${input.sedeId}-${dayOfWeek}`,
      doctorId: input.doctorId,
      sedeId: input.sedeId,
      specialty: 'Médico Fisiatría',
      dayOfWeek,
      startTime: '07:00:00',
      endTime: '17:00:00',
      slotDurationMinutes: 30,
      maxPatientsPerSlot: 1,
      active: true,
    }))
  }

  async createManualAppointment(
    input: AdvisorCreateManualAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS + 120)

    return {
      id: `advisor-appt-${Date.now()}`,
      patientId: input.patientId,
      doctorId: input.doctorId,
      secondaryDoctorId: input.secondaryDoctorId ?? null,
      sedeId: input.sedeId,
      scheduleId: input.scheduleId,
      appointmentDate: input.appointmentDate,
      appointmentTime: normalizeTimeToHHmmss(input.appointmentTime),
      durationMinutes: 30,
      appointmentType: input.appointmentType,
      status: input.appointmentType.startsWith('TERAPIA_')
        ? 'PENDIENTE_CONFIRMACION_GRUPO'
        : 'SCHEDULED',
      bookingChannel: 'STAFF',
      n8nConversationId: null,
      reason: input.reason ?? null,
      notes: null,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }
}

export const advisorAppointmentMockService = new AdvisorAppointmentMockService()

export function resolveMockScheduleDayOfWeekFromDate(
  dateIso: string,
): AdvisorDoctorScheduleDayOfWeek {
  return toWeekDay(dateIso)
}
