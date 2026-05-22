import { mockTherapyAppointmentService } from '@/features/appointments/services/adapters/mock/therapy-appointment.service.mock'
import type { TherapyAppointmentService } from '@/features/appointments/services/contracts/therapy-appointment-service'

let cachedService: TherapyAppointmentService | null = null

export function getTherapyAppointmentService(): TherapyAppointmentService {
  if (cachedService) {
    return cachedService
  }

  const hasApiUrl = Boolean(process.env.NEXT_PUBLIC_API_URL)

  if (hasApiUrl) {
    // TODO: return HTTP adapter implementation when backend is available.
    // Example: cachedService = new HttpTherapyAppointmentService(process.env.NEXT_PUBLIC_API_URL)
    cachedService = mockTherapyAppointmentService
    return cachedService
  }

  cachedService = mockTherapyAppointmentService
  return cachedService
}
