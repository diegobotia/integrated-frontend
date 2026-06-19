import type { AgendaDay, MonthDaySummary, WorkSchedule } from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

export interface DoctorService {
  getAgendaDay(date?: string): Promise<AgendaDay>
  getAgendaMonth(): Promise<MonthDaySummary[]>
  getUpcomingAppointments(): Promise<AgendaAppointment[]>
  getWorkScheduleDraft(): Promise<WorkSchedule>
  saveWorkSchedule(schedule: WorkSchedule): Promise<WorkSchedule>
}
