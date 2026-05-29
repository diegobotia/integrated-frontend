import type {
  BackendAppointmentResponseContract,
  BackendCreateManualAppointmentRequestContract,
  BackendCreateAdministrativeAppointmentRequestContract,
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorAvailableContract,
  BackendPatientSummaryContract,
  BackendScheduleTemplateContract,
} from '@/features/appointments/services/contracts/advisor-appointment.contracts'
import type {
  AdvisorCreatedAppointment,
  AdvisorCreateAdministrativeAppointmentInput,
  AdvisorCreateManualAppointmentInput,
  AdvisorDoctorAvailabilityByDateSlot,
  AdvisorDoctorAvailabilitySlot,
  AdvisorDoctorOption,
  AdvisorDoctorScheduleDayOfWeek,
  AdvisorScheduleTemplate,
} from '@/features/appointments/types/advisor-appointment.model'
import type {
  CustomAppointmentPatientRecord,
  PatientPersonalData,
} from '@/features/appointments/types/custom-appointment'
import type {
  TherapyPatientPersonalData,
  TherapyPatientRecord,
} from '@/features/appointments/types/therapy-appointment'
import type { PacienteFull } from '@/shared/types/medicalAttention'

const VENUE_LABEL_TO_SEDE_ID: Record<string, number> = {
  'Sede Conquistadores': 1,
  'Sede Belen': 2,
}

const SEDE_ID_TO_VENUE_LABEL: Record<number, string> = {
  1: 'Sede Conquistadores',
  2: 'Sede Belen',
}

const DATE_DAY_TO_WEEKDAY: AdvisorDoctorScheduleDayOfWeek[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
]

function toIsoDate(value: string | null | undefined): string {
  if (!value) {
    return ''
  }
  return value.slice(0, 10)
}

function splitPatientName(fullName: string): { firstName: string; lastName: string } {
  const normalized = fullName.trim().replace(/\s+/g, ' ')
  if (!normalized) {
    return { firstName: '', lastName: '' }
  }
  const tokens = normalized.split(' ')
  if (tokens.length === 1) {
    return { firstName: tokens[0] ?? '', lastName: '' }
  }
  const firstName = tokens.shift() ?? ''
  const lastName = tokens.join(' ')
  return { firstName, lastName }
}

function buildPatientFullName(patient: PacienteFull): string {
  const dynamicPatient = patient as PacienteFull & {
    nombres?: string
    apellidos?: string
  }

  const fromNombre = patient.nombre?.trim()
  if (fromNombre) {
    return fromNombre
  }

  const firstNames = dynamicPatient.nombres?.trim() ?? ''
  const lastNames = dynamicPatient.apellidos?.trim() ?? ''
  const composedName = `${firstNames} ${lastNames}`.trim()
  if (composedName) {
    return composedName
  }

  return ''
}

function mapPacienteToPersonalData(patient: PacienteFull): PatientPersonalData {
  return {
    fullName: buildPatientFullName(patient),
    birthDate: toIsoDate(patient.fecha_nacimiento),
    gender: patient.genero?.descripcion ?? '',
    maritalStatus: patient.estado_civil?.descripcion ?? '',
    occupation: patient.ocupacion?.descripcion ?? '',
    address: patient.direccion?.detalle ?? '',
    phone: patient.contacto?.telefono ?? '',
    bloodType: patient.grupo_sanguineo?.descripcion ?? '',
    educationLevel: patient.escolaridad?.descripcion ?? '',
    socialLevel: patient.estrato != null ? String(patient.estrato) : '',
    nationality: patient.pais_origen?.descripcion ?? '',
  }
}

function mapPacienteToTherapyPersonalData(
  patient: PacienteFull,
): TherapyPatientPersonalData {
  return {
    ...mapPacienteToPersonalData(patient),
  }
}

export function mapVenueLabelToSedeId(venue: string): number | null {
  const normalized = venue.trim()
  if (!normalized) {
    return null
  }
  return VENUE_LABEL_TO_SEDE_ID[normalized] ?? null
}

export function mapSedeIdToVenueLabel(sedeId: number): string | null {
  return SEDE_ID_TO_VENUE_LABEL[sedeId] ?? null
}

export function mapDateToWeekDay(dateIso: string): AdvisorDoctorScheduleDayOfWeek {
  const date = new Date(`${dateIso}T00:00:00`)
  return DATE_DAY_TO_WEEKDAY[date.getDay()] ?? 'MONDAY'
}

export function mapListAvailableDoctorsQueryToQueryParams(input: {
  specialty?: string
  sedeId?: number
  availabilityDate?: string
}): URLSearchParams {
  const params = new URLSearchParams()

  if (input.specialty?.trim()) {
    params.set('specialty', input.specialty.trim())
  }
  if (input.sedeId != null) {
    params.set('sedeId', String(input.sedeId))
  }
  if (input.availabilityDate?.trim()) {
    params.set('availabilityDate', input.availabilityDate.trim())
  }

  return params
}

export function mapDoctorAvailabilityRangeQueryToQueryParams(input: {
  sedeId: number
  from?: string
  to?: string
  startDate?: string
}): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(input.sedeId))
  if (input.from?.trim()) {
    params.set('from', input.from.trim())
  }
  if (input.to?.trim()) {
    params.set('to', input.to.trim())
  }
  if (input.startDate?.trim()) {
    params.set('startDate', input.startDate.trim())
  }
  return params
}

export function mapDoctorAvailabilityByDateQueryToQueryParams(input: {
  sedeId: number
  date: string
}): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(input.sedeId))
  params.set('date', input.date)
  return params
}

export function mapScheduleByDayQueryToQueryParams(input: {
  sedeId: number
}): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(input.sedeId))
  return params
}

export function mapScheduleTemplatesQueryToQueryParams(input: {
  sedeId: number
}): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(input.sedeId))
  return params
}

export function mapTimeToBackendFormat(time: string): string {
  const normalized = time.trim()
  if (!normalized) {
    return ''
  }
  if (/^\d{2}:\d{2}:\d{2}$/.test(normalized)) {
    return normalized
  }
  if (/^\d{2}:\d{2}$/.test(normalized)) {
    return `${normalized}:00`
  }
  return normalized
}

export function mapDoctorContractToModel(
  contract: BackendDoctorAvailableContract,
): AdvisorDoctorOption {
  const resolvedDoctorId = (contract.doctorId ?? contract.medicoId ?? '').trim()
  const resolvedDoctorName = (contract.name ?? '').trim()
  return {
    id: resolvedDoctorId,
    fullName: resolvedDoctorName,
    specialties: contract.specialties ?? [],
  }
}

export function mapAvailabilityRangeContractToModel(
  contract: BackendDoctorAvailabilityRangeResponseContract,
): AdvisorDoctorAvailabilitySlot[] {
  return contract.days.flatMap((day) =>
    day.slots.map((slot) => ({
      date: day.date,
      time: slot.time,
      durationMinutes: slot.durationMinutes,
      availableSeats: slot.availableSeats,
    })),
  )
}

export function mapAvailabilityByDateContractToModel(
  contracts: BackendDoctorAvailabilityByDateSlotContract[],
): AdvisorDoctorAvailabilityByDateSlot[] {
  return contracts.map((slot) => ({
    date: slot.date,
    time: slot.time,
    durationMinutes: slot.durationMinutes,
  }))
}

export function mapScheduleContractToModel(
  contract: BackendScheduleTemplateContract,
): AdvisorScheduleTemplate {
  return {
    id: contract.id,
    doctorId: contract.medicoId,
    sedeId: contract.sedeId,
    specialty: contract.specialty,
    dayOfWeek: contract.dayOfWeek,
    startTime: contract.startTime,
    endTime: contract.endTime,
    slotDurationMinutes: contract.slotDurationMinutes,
    maxPatientsPerSlot: contract.maxPatientsPerSlot,
    active: contract.isActive,
  }
}

export function mapCreateManualAppointmentInputToRequest(
  input: AdvisorCreateManualAppointmentInput,
): BackendCreateManualAppointmentRequestContract {
  return {
    patientId: input.patientId,
    doctorId: input.doctorId,
    sedeId: input.sedeId,
    secondaryDoctorId: input.secondaryDoctorId ?? null,
    scheduleId: input.scheduleId,
    appointmentDate: input.appointmentDate,
    appointmentTime: mapTimeToBackendFormat(input.appointmentTime),
    appointmentType: input.appointmentType,
    reason: input.reason?.trim() || undefined,
    bookingChannel: 'STAFF',
  }
}

export function mapCreateAdministrativeAppointmentInputToRequest(
  input: AdvisorCreateAdministrativeAppointmentInput,
): BackendCreateAdministrativeAppointmentRequestContract {
  return {
    participantDoctorIds: input.participantDoctorIds,
    sedeId: input.sedeId,
    appointmentDate: input.appointmentDate,
    appointmentTime: mapTimeToBackendFormat(input.appointmentTime),
    durationMinutes: input.durationMinutes,
    reason: input.reason?.trim() || undefined,
  }
}

export function mapAppointmentResponseToModel(
  contract: BackendAppointmentResponseContract,
): AdvisorCreatedAppointment {
  return {
    id: contract.id,
    patientId: contract.patientId,
    doctorId: contract.medicoId,
    secondaryDoctorId: contract.secondaryMedicoId ?? null,
    sedeId: contract.sedeId,
    scheduleId: contract.scheduleId,
    appointmentDate: contract.appointmentDate,
    appointmentTime: contract.appointmentTime,
    durationMinutes: contract.durationMinutes,
    appointmentType: contract.appointmentType,
    status: contract.status,
    bookingChannel: contract.bookingChannel,
    n8nConversationId: contract.n8nConversationId ?? null,
    reason: contract.reason ?? null,
    notes: contract.notes ?? null,
    medicoDisplayName: contract.medicoDisplayName ?? null,
    patientDisplayName: contract.patientDisplayName ?? null,
    administrative: contract.administrative,
    createdAt: contract.createdAt,
    updatedAt: contract.updatedAt ?? null,
  }
}

export function mapPatientSummaryToModel(
  contract: BackendPatientSummaryContract,
): { id: string; fullName: string; numIdentificacion: string; codTipoIdentificacion: string } {
  return {
    id: contract.id,
    fullName: contract.fullName,
    numIdentificacion: contract.numIdentificacion,
    codTipoIdentificacion: contract.codTipoIdentificacion,
  }
}

export function mapPacienteToCustomAppointmentRecord(
  patient: PacienteFull,
): CustomAppointmentPatientRecord {
  return {
    id: patient.id,
    documentType: patient.tipo_identificacion?.codigo ?? '',
    documentNumber: patient.num_identificacion ?? '',
    personalData: mapPacienteToPersonalData(patient),
  }
}

export function mapPacienteToTherapyPatientRecord(
  patient: PacienteFull,
): TherapyPatientRecord {
  return {
    id: patient.id,
    documentType: patient.tipo_identificacion?.codigo ?? '',
    documentNumber: patient.num_identificacion ?? '',
    personalData: mapPacienteToTherapyPersonalData(patient),
  }
}

export function mapMedicalBoardPatientDisplayName(patient: PacienteFull): string {
  const parsed = splitPatientName(buildPatientFullName(patient))
  const joined = `${parsed.firstName} ${parsed.lastName}`.trim()
  return joined
}
