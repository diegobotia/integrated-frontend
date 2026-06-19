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
  AdminCreateBloqueoInput,
  AppointmentListFilters,
  AppointmentPage,
  AdvisorCreatedAppointment,
  AdvisorCreateAdministrativeAppointmentInput,
  AdvisorCreateManualAppointmentInput,
  AdvisorDoctorAvailabilityByDateSlot,
  AdvisorDoctorAvailabilitySlot,
  AdvisorDoctorOption,
  AdvisorDoctorScheduleDayOfWeek,
  AdvisorPatientRecord,
  AdvisorPatientSearchInput,
  AdvisorScheduleTemplate,
  CancelAppointmentInput,
  RescheduleAppointmentInput,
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
      additionalMedicoIds: input.additionalMedicoIds ?? [],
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
      medicoDisplayName: null,
      patientDisplayName: null,
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async createBloqueo(
    input: AdminCreateBloqueoInput,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS + 120)

    return {
      id: `bloqueo-${Date.now()}`,
      patientId: input.patientId,
      doctorId: input.doctorId,
      additionalMedicoIds: [],
      sedeId: input.sedeId,
      scheduleId: null,
      appointmentDate: input.appointmentDate,
      appointmentTime: normalizeTimeToHHmmss(input.appointmentTime),
      durationMinutes: 30,
      appointmentType: 'BLOQUEO',
      status: 'SCHEDULED',
      bookingChannel: 'STAFF',
      n8nConversationId: null,
      reason: input.reason ?? null,
      notes: null,
      medicoDisplayName: null,
      patientDisplayName: null,
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async createAdministrativeAppointment(
    input: AdvisorCreateAdministrativeAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS + 120)

    return {
      id: `admin-appt-${Date.now()}`,
      patientId: null,
      doctorId: input.participantDoctorIds[0] ?? '',
      additionalMedicoIds: input.participantDoctorIds.slice(1),
      sedeId: input.sedeId,
      scheduleId: '',
      appointmentDate: input.appointmentDate,
      appointmentTime: normalizeTimeToHHmmss(input.appointmentTime),
      durationMinutes: input.durationMinutes ?? 30,
      appointmentType: 'STAFF',
      status: 'SCHEDULED',
      bookingChannel: 'STAFF',
      n8nConversationId: null,
      reason: input.reason ?? null,
      notes: null,
      medicoDisplayName: null,
      patientDisplayName: null,
      administrative: true,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async findPatientByDocumentBackend(input: {
    numIdentificacion: string
    codTipoIdentificacion?: string
  }): Promise<{ id: string; fullName: string; numIdentificacion: string; codTipoIdentificacion: string } | null> {
    await sleep(MOCK_LATENCY_MS)
    if (!input.numIdentificacion.trim()) return null
    return {
      id: 'mock-patient-uuid',
      fullName: 'Juan Pérez Mock',
      numIdentificacion: input.numIdentificacion,
      codTipoIdentificacion: input.codTipoIdentificacion ?? '',
    }
  }

  async searchSpecialists(_input: {
    q?: string
    numDoc?: string
    registro?: string
    specialty?: string
    active?: boolean
    page?: number
    size?: number
  }): Promise<{
    content: Array<{
      id: string
      firstName: string
      lastName: string
      fullName: string
      numDoc: string
      registro: string
      specialty: string
      active: boolean
    }>
    page: number
    size: number
    totalElements: number
    totalPages: number
  }> {
    await sleep(MOCK_LATENCY_MS)
    return {
      content: [
        {
          id: 'mock-specialist-1',
          firstName: 'Ana',
          lastName: 'Martínez',
          fullName: 'Ana Martínez',
          numDoc: '10002',
          registro: 'MED002',
          specialty: 'Dolor',
          active: true,
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    }
  }

  async getSpecialistById(specialistId: string): Promise<{
    id: string
    firstName: string
    lastName: string
    fullName: string
    numDoc: string
    registro: string
    specialty: string
    active: boolean
  }> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: specialistId,
      firstName: 'Ana',
      lastName: 'Martínez',
      fullName: 'Ana Martínez',
      numDoc: '10002',
      registro: 'MED002',
      specialty: 'Dolor',
      active: true,
    }
  }

  async listAppointments(
    _filters: AppointmentListFilters,
  ): Promise<AppointmentPage> {
    await sleep(MOCK_LATENCY_MS)
    return {
      content: [],
      page: 0,
      size: 20,
      totalElements: 0,
      totalPages: 0,
    }
  }

  async confirmAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'CONFIRMED',
      bookingChannel: 'STAFF',
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async checkInAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'CHECKED_IN',
      bookingChannel: 'STAFF',
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async markNoShow(appointmentId: string): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'NO_SHOW',
      bookingChannel: 'STAFF',
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async completeAppointment(
    appointmentId: string,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'COMPLETED',
      bookingChannel: 'STAFF',
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async cancelAppointment(
    appointmentId: string,
    _input: CancelAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'CANCELLED',
      bookingChannel: 'STAFF',
      administrative: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
  }

  async rescheduleAppointment(
    appointmentId: string,
    _input: RescheduleAppointmentInput,
  ): Promise<AdvisorCreatedAppointment> {
    await sleep(MOCK_LATENCY_MS)
    return {
      id: appointmentId,
      patientId: null,
      doctorId: '',
      additionalMedicoIds: [],
      sedeId: 1,
      scheduleId: null,
      appointmentDate: '',
      appointmentTime: '',
      durationMinutes: 30,
      appointmentType: 'PRESENCIAL',
      status: 'SCHEDULED',
      bookingChannel: 'STAFF',
      administrative: false,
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
