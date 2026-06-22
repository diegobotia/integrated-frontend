import type { DoctorScheduleService } from '@/features/appointments/services/contracts/doctor-schedule.service'
import { doctorScheduleHttpService } from '@/features/appointments/services/adapters/http/doctor-schedule.service.http'
import { doctorScheduleMockService } from '@/features/appointments/services/adapters/mock/doctor-schedule.service.mock'

let cachedService: DoctorScheduleService | null = null

export function getDoctorScheduleService(): DoctorScheduleService {
  if (cachedService) {
    return cachedService
  }

  const useMock = process.env.NEXT_PUBLIC_APPOINTMENTS_DOCTOR_SCHEDULE_MOCK === 'true'
  cachedService = useMock ? doctorScheduleMockService : doctorScheduleHttpService
  return cachedService
}
