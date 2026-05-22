import {
  customAppointmentAvailabilityDoctorsMock,
  customAppointmentAvailabilitySlotsMock,
} from '@/features/appointments/mocks/custom-appointment-availability.mock'
import type { AvailabilityDoctorOption } from '@/features/appointments/types/custom-appointment'

export function getAvailableDoctors(
  specialty?: string,
  venue?: string,
): AvailabilityDoctorOption[] {
  return customAppointmentAvailabilityDoctorsMock.filter((doctor) => {
    const specialtyMatch = specialty
      ? doctor.specialties.includes(specialty)
      : true
    const venueMatch = venue ? doctor.venues.includes(venue) : true
    return specialtyMatch && venueMatch
  })
}

export function getAvailableTimeSlots(doctorId: string, date: string): string[] {
  if (!doctorId || !date) {
    return []
  }

  const record = customAppointmentAvailabilitySlotsMock.find(
    (slotRecord) =>
      slotRecord.doctorId === doctorId && slotRecord.date === date,
  )

  return record?.slots ?? []
}

export function getAvailableDatesByDoctor(doctorId: string): string[] {
  if (!doctorId) {
    return []
  }

  return customAppointmentAvailabilitySlotsMock
    .filter((slotRecord) => slotRecord.doctorId === doctorId)
    .map((slotRecord) => slotRecord.date)
    .sort((a, b) => a.localeCompare(b))
}

export function getAvailableMonthsByDoctor(doctorId: string): string[] {
  return [...new Set(getAvailableDatesByDoctor(doctorId).map((date) => date.slice(0, 7)))]
}

export function getNearestAvailableDate(doctorId: string): string | null {
  const availableDates = getAvailableDatesByDoctor(doctorId)
  if (availableDates.length === 0) {
    return null
  }

  const today = new Date()
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const nextDate = availableDates.find((date) => date >= todayIso)
  return nextDate ?? availableDates[0] ?? null
}
