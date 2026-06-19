import type {
  DoctorAvailabilityByDateQuery,
  DoctorAvailabilityByDateSlot,
  DoctorAvailabilityRange,
  DoctorAvailabilityRangeQuery,
  DoctorOwnSchedule,
  DoctorOwnScheduleQuery,
  DoctorScheduleByDayQuery,
  DoctorScheduleTemplate,
  DoctorScheduleTemplatesQuery,
} from '@/features/appointments/types/doctor-schedule.model'

export interface DoctorScheduleService {
  getOwnSchedule(query: DoctorOwnScheduleQuery): Promise<DoctorOwnSchedule>
  listTemplates(query: DoctorScheduleTemplatesQuery): Promise<DoctorScheduleTemplate[]>
  getTemplateByDay(query: DoctorScheduleByDayQuery): Promise<DoctorScheduleTemplate>
  getAvailabilityByDate(
    query: DoctorAvailabilityByDateQuery,
  ): Promise<DoctorAvailabilityByDateSlot[]>
  getAvailabilityRange(
    query: DoctorAvailabilityRangeQuery,
  ): Promise<DoctorAvailabilityRange>
}
