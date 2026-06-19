import type { DoctorService } from '@/features/appointments/services/contracts/doctor-service'
import type { AgendaDay, Appointment, MonthDaySummary, WorkSchedule } from '@/features/appointments/types/domain'
import {
  doctorAgendaDayMock,
  doctorUpcomingAppointmentsMock,
  doctorWorkScheduleMock,
} from '@/features/appointments/mocks/doctor.mock'

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

function isIndividualAppointment(
  appointment: AgendaAppointment,
): appointment is Appointment {
  return !Array.isArray(appointment.patient)
}

function getAllMockAppointments(): Appointment[] {
  const byId = new Map<string, Appointment>()

  for (const appointment of doctorAgendaDayMock.appointments) {
    byId.set(appointment.id, appointment)
  }

  for (const appointment of doctorUpcomingAppointmentsMock) {
    if (isIndividualAppointment(appointment)) {
      byId.set(appointment.id, appointment)
    }
  }

  return [...byId.values()]
}

export class MockDoctorService implements DoctorService {
  async getAgendaDay(date?: string): Promise<AgendaDay> {
    await sleep(120)
    const selectedDate = date ?? doctorAgendaDayMock.date
    const appointments = getAllMockAppointments().filter(
      (appointment) => appointment.date === selectedDate,
    )
    const therapyAppointments = doctorAgendaDayMock.therapyAppointments.filter(
      (appointment) => appointment.date === selectedDate,
    )

    return structuredClone({
      date: selectedDate,
      appointments,
      therapyAppointments,
    })
  }

  async getAgendaMonth(): Promise<MonthDaySummary[]> {
    await sleep(120)
    const appointmentsByDate = getAllMockAppointments().reduce<
      Record<string, number>
    >((acc, appointment) => {
      acc[appointment.date] = (acc[appointment.date] ?? 0) + 1
      return acc
    }, {})

    const summary = Object.entries(appointmentsByDate)
      .map(([date, totalAppointments]) => ({
        date,
        totalAppointments,
        highlightedAppointments: 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return structuredClone(summary)
  }

  async getUpcomingAppointments(): Promise<AgendaAppointment[]> {
    await sleep(120)
    return structuredClone(doctorUpcomingAppointmentsMock)
  }

  async getWorkScheduleDraft(): Promise<WorkSchedule> {
    await sleep(120)
    return structuredClone(doctorWorkScheduleMock)
  }

  async saveWorkSchedule(schedule: WorkSchedule): Promise<WorkSchedule> {
    await sleep(220)
    return structuredClone(schedule)
  }
}

export const mockDoctorService = new MockDoctorService()
