import type { AgendaDay, Appointment, MonthDaySummary, WorkSchedule } from '@/features/appointments/types/domain'

export interface DoctorService {
  getAgendaDay(date?: string): Promise<AgendaDay>
  getAgendaMonth(): Promise<MonthDaySummary[]>
  getUpcomingAppointments(): Promise<Appointment[]>
  getWorkScheduleDraft(): Promise<WorkSchedule>
  saveWorkSchedule(schedule: WorkSchedule): Promise<WorkSchedule>
}
