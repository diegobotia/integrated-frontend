import { advisorAppointmentHttpService } from '@/features/appointments/services/adapters/http/advisor-appointment.service.http'
import { advisorAppointmentMockService } from '@/features/appointments/services/adapters/mock/advisor-appointment.service.mock'
import type { AdvisorAppointmentService } from '@/features/appointments/services/contracts/advisor-appointment.service'

let cachedService: AdvisorAppointmentService | null = null

export function getAdvisorAppointmentService(): AdvisorAppointmentService {
  if (cachedService) {
    return cachedService
  }

  const useMock = process.env.NEXT_PUBLIC_APPOINTMENTS_ADVISOR_MOCK === 'true'
  cachedService = useMock
    ? advisorAppointmentMockService
    : advisorAppointmentHttpService
  return cachedService
}
