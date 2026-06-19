import type {
  BackendDoctorAvailabilityByDateSlotContract,
  BackendDoctorAvailabilityRangeResponseContract,
  BackendDoctorAppointmentContract,
  BackendDoctorOwnScheduleResponseContract,
  BackendDoctorScheduleTemplateContract,
} from '@/features/appointments/services/contracts/doctor-schedule.contracts'
import type {
  DoctorAvailabilityByDateQuery,
  DoctorAvailabilityByDateSlot,
  DoctorAvailabilityRange,
  DoctorAvailabilityRangeQuery,
  DoctorOwnSchedule,
  DoctorOwnScheduleQuery,
  DoctorScheduleAppointment,
  DoctorScheduleByDayQuery,
  DoctorScheduleTemplate,
  DoctorScheduleTemplatesQuery,
} from '@/features/appointments/types/doctor-schedule.model'

export function mapOwnScheduleQueryToQueryParams(
  query: DoctorOwnScheduleQuery,
): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(query.sedeId))

  if (query.from) {
    params.set('from', query.from)
  }
  if (query.to) {
    params.set('to', query.to)
  }

  return params
}

export function mapDoctorTemplatesQueryToQueryParams(
  query: DoctorScheduleTemplatesQuery,
): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(query.sedeId))
  return params
}

export function mapDoctorScheduleByDayQueryToQueryParams(
  query: DoctorScheduleByDayQuery,
): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(query.sedeId))
  return params
}

export function mapDoctorAvailabilityByDateQueryToQueryParams(
  query: DoctorAvailabilityByDateQuery,
): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(query.sedeId))
  params.set('date', query.date)
  return params
}

export function mapDoctorAvailabilityRangeQueryToQueryParams(
  query: DoctorAvailabilityRangeQuery,
): URLSearchParams {
  const params = new URLSearchParams()
  params.set('sedeId', String(query.sedeId))

  if (query.from) {
    params.set('from', query.from)
  }
  if (query.to) {
    params.set('to', query.to)
  }

  return params
}

export function mapScheduleTemplateContractToModel(
  contract: BackendDoctorScheduleTemplateContract,
): DoctorScheduleTemplate {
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

export function mapDoctorAppointmentContractToModel(
  contract: BackendDoctorAppointmentContract,
): DoctorScheduleAppointment {
  return {
    id: contract.id,
    patientId: contract.patientId,
    doctorId: contract.medicoId,
    sedeId: contract.sedeId,
    additionalMedicoIds: contract.additionalMedicoIds ?? [],
    scheduleId: contract.scheduleId ?? null,
    appointmentDate: contract.appointmentDate,
    appointmentTime: contract.appointmentTime,
    durationMinutes: contract.durationMinutes,
    appointmentType: contract.appointmentType,
    status: contract.status,
    bookingChannel: contract.bookingChannel,
    reason: contract.reason ?? null,
    notes: contract.notes ?? null,
    medicoDisplayName: contract.medicoDisplayName ?? null,
    patientDisplayName: contract.patientDisplayName ?? null,
    administrative: contract.administrative,
    createdAt: contract.createdAt,
    updatedAt: contract.updatedAt,
  }
}

export function mapOwnScheduleContractToModel(
  contract: BackendDoctorOwnScheduleResponseContract,
): DoctorOwnSchedule {
  return {
    doctorId: contract.medicoId,
    fromDate: contract.fromDate,
    toDate: contract.toDate,
    scheduleTemplates: contract.scheduleTemplates.map(
      mapScheduleTemplateContractToModel,
    ),
    appointments: contract.appointments.map(mapDoctorAppointmentContractToModel),
  }
}

export function mapAvailabilityByDateContractToModel(
  contracts: BackendDoctorAvailabilityByDateSlotContract[],
): DoctorAvailabilityByDateSlot[] {
  return contracts.map((slot) => ({
    date: slot.date,
    time: slot.time,
    durationMinutes: slot.durationMinutes,
  }))
}

export function mapAvailabilityRangeContractToModel(
  contract: BackendDoctorAvailabilityRangeResponseContract,
): DoctorAvailabilityRange {
  return {
    doctorId: contract.medicoId,
    sedeId: contract.sedeId,
    fromDate: contract.fromDate,
    toDate: contract.toDate,
    totalAvailableSlots: contract.totalAvailableSlots,
    days: contract.days.map((day) => ({
      date: day.date,
      slots: day.slots.map((slot) => ({
        time: slot.time,
        durationMinutes: slot.durationMinutes,
        availableSeats: slot.availableSeats,
      })),
    })),
  }
}
