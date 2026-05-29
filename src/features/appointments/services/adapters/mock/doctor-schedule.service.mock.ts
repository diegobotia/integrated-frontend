import {
  doctorAgendaDayMock,
  doctorAvailabilityByDateMock,
  doctorMonthsWithoutProgrammedScheduleMock,
  doctorWorkScheduleMock,
} from '@/features/appointments/mocks/doctor.mock'
import type { DoctorScheduleService } from '@/features/appointments/services/contracts/doctor-schedule.service'
import type {
  DoctorAvailabilityByDateQuery,
  DoctorAvailabilityByDateSlot,
  DoctorAvailabilityRange,
  DoctorAvailabilityRangeQuery,
  DoctorOwnSchedule,
  DoctorOwnScheduleQuery,
  DoctorScheduleByDayQuery,
  DoctorScheduleDayOfWeek,
  DoctorScheduleTemplate,
  DoctorScheduleTemplatesQuery,
} from '@/features/appointments/types/doctor-schedule.model'

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

const DAY_KEYS: DoctorScheduleDayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

function hourToTime(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00:00`
}

function toDayKey(dateIso: string): DoctorScheduleDayOfWeek {
  const day = new Date(`${dateIso}T12:00:00`).getDay()
  return DAY_KEYS[(day + 6) % 7]
}

function hasScheduleProgrammedForMonth(month?: string): boolean {
  if (!month) {
    return true
  }
  if (doctorMonthsWithoutProgrammedScheduleMock.includes(month)) {
    return false
  }
  return true
}

function getMockTemplates(sedeId: number, month?: string): DoctorScheduleTemplate[] {
  if (!hasScheduleProgrammedForMonth(month)) {
    return []
  }
  const byDay = new Map<DoctorScheduleDayOfWeek, DoctorScheduleTemplate>()

  for (const selectedDate of doctorWorkScheduleMock.selectedDates) {
    const dayOfWeek = toDayKey(selectedDate)
    if (!byDay.has(dayOfWeek)) {
      byDay.set(dayOfWeek, {
        id: `template-${dayOfWeek.toLowerCase()}`,
        doctorId: doctorWorkScheduleMock.doctorId,
        sedeId,
        specialty: 'Medicina general',
        dayOfWeek,
        startTime: hourToTime(doctorWorkScheduleMock.morning.fromHour),
        endTime: hourToTime(doctorWorkScheduleMock.afternoon.toHour),
        slotDurationMinutes: doctorWorkScheduleMock.appointmentDurationMinutes,
        maxPatientsPerSlot: 1,
        active: true,
      })
    }
  }

  return [...byDay.values()]
}

function createSlotsForDate(date: string): DoctorAvailabilityByDateSlot[] {
  const predefined = doctorAvailabilityByDateMock[date]
  if (predefined) {
    return predefined.map((slot) => ({
      date,
      time: slot.time,
      durationMinutes: slot.durationMinutes,
    }))
  }

  if (!doctorWorkScheduleMock.selectedDates.includes(date)) {
    return []
  }

  const slots: DoctorAvailabilityByDateSlot[] = []
  const duration = doctorWorkScheduleMock.appointmentDurationMinutes

  const ranges = [
    [doctorWorkScheduleMock.morning.fromHour, doctorWorkScheduleMock.morning.toHour],
    [
      doctorWorkScheduleMock.afternoon.fromHour,
      doctorWorkScheduleMock.afternoon.toHour,
    ],
  ]

  for (const [fromHour, toHour] of ranges) {
    for (let totalMinutes = fromHour * 60; totalMinutes < toHour * 60; totalMinutes += duration) {
      const hour = Math.floor(totalMinutes / 60)
      const minute = totalMinutes % 60
      slots.push({
        date,
        time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`,
        durationMinutes: duration,
      })
    }
  }

  return slots
}

function toDateIso(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDateRange(from?: string, to?: string): { fromDate: string; toDate: string } {
  const today = new Date()
  const fromDate = from ?? toDateIso(today)
  const end = new Date(`${fromDate}T12:00:00`)
  end.setDate(end.getDate() + 6)
  const toDate = to ?? toDateIso(end)
  return { fromDate, toDate }
}

function getAvailabilitySeatsByDate(date: string): Record<string, number> {
  const predefined = doctorAvailabilityByDateMock[date] ?? []
  return predefined.reduce<Record<string, number>>((acc, slot) => {
    acc[slot.time] = slot.availableSeats
    return acc
  }, {})
}

function getDatesInRange(fromDate: string, toDate: string): string[] {
  const from = new Date(`${fromDate}T12:00:00`)
  const to = new Date(`${toDate}T12:00:00`)
  if (from > to) {
    return []
  }
  const dates: string[] = []
  for (let date = new Date(from); date <= to; date.setDate(date.getDate() + 1)) {
    dates.push(toDateIso(date))
  }
  return dates
}

function buildOwnSchedule(query: DoctorOwnScheduleQuery): DoctorOwnSchedule {
  const { fromDate, toDate } = getDateRange(query.from, query.to)
  const rangeDates = getDatesInRange(fromDate, toDate)
  const maxAppointments = Math.max(1, rangeDates.length * 2)
  const appointments = doctorAgendaDayMock.appointments
    .slice(0, maxAppointments)
    .map((appointment, index) => ({
      id: appointment.id,
      patientId: appointment.patient.id,
      doctorId: appointment.doctorId,
      sedeId: query.sedeId,
      secondaryDoctorId: null,
      scheduleId: `schedule-${index + 1}`,
      appointmentDate: rangeDates[index % rangeDates.length] ?? fromDate,
      appointmentTime: `${appointment.startTime}:00`,
      durationMinutes: 30,
      appointmentType: appointment.appointmentType,
      status: appointment.status,
      bookingChannel: 'STAFF',
      reason: null,
      notes: null,
      medicoDisplayName: null,
      patientDisplayName: null,
      administrative: false,
      createdAt: '2026-01-01T08:00:00',
      updatedAt: '2026-01-01T08:00:00',
    }))

  return {
    doctorId: doctorWorkScheduleMock.doctorId,
    fromDate,
    toDate,
    scheduleTemplates: getMockTemplates(query.sedeId),
    appointments,
  }
}

export class DoctorScheduleMockService implements DoctorScheduleService {
  async getOwnSchedule(query: DoctorOwnScheduleQuery): Promise<DoctorOwnSchedule> {
    await sleep(140)
    return structuredClone(buildOwnSchedule(query))
  }

  async listTemplates(
    query: DoctorScheduleTemplatesQuery,
  ): Promise<DoctorScheduleTemplate[]> {
    await sleep(100)
    return structuredClone(
      getMockTemplates(query.sedeId, query.month).filter(
        (template) => template.doctorId === query.doctorId,
      ),
    )
  }

  async getTemplateByDay(
    query: DoctorScheduleByDayQuery,
  ): Promise<DoctorScheduleTemplate> {
    await sleep(100)
    const template = getMockTemplates(query.sedeId, query.month).find(
      (item) => item.doctorId === query.doctorId && item.dayOfWeek === query.dayOfWeek,
    )
    if (!template) {
      throw new Error('No se encontró plantilla para el día seleccionado.')
    }
    return structuredClone(template)
  }

  async getAvailabilityByDate(
    query: DoctorAvailabilityByDateQuery,
  ): Promise<DoctorAvailabilityByDateSlot[]> {
    await sleep(110)
    if (query.doctorId !== doctorWorkScheduleMock.doctorId) {
      return []
    }
    return structuredClone(createSlotsForDate(query.date))
  }

  async getAvailabilityRange(
    query: DoctorAvailabilityRangeQuery,
  ): Promise<DoctorAvailabilityRange> {
    await sleep(120)
    const { fromDate, toDate } = getDateRange(query.from, query.to)
    const from = new Date(`${fromDate}T12:00:00`)
    const to = new Date(`${toDate}T12:00:00`)
    const days: DoctorAvailabilityRange['days'] = []

    for (let date = new Date(from); date <= to; date.setDate(date.getDate() + 1)) {
      const dayDate = toDateIso(date)
      const seatsByTime = getAvailabilitySeatsByDate(dayDate)
      const slots = query.doctorId === doctorWorkScheduleMock.doctorId
        ? createSlotsForDate(dayDate).map((slot) => ({
            time: slot.time,
            durationMinutes: slot.durationMinutes,
            availableSeats: seatsByTime[slot.time] ?? 1,
          }))
        : []
      days.push({ date: dayDate, slots })
    }

    return structuredClone({
      doctorId: query.doctorId,
      sedeId: query.sedeId,
      fromDate,
      toDate,
      totalAvailableSlots: days.reduce((sum, day) => sum + day.slots.length, 0),
      days,
    })
  }
}

export const doctorScheduleMockService = new DoctorScheduleMockService()
