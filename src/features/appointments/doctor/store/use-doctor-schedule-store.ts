import { useCallback, useMemo, useState } from 'react'
import { ApiError } from '@/shared/services/httpClient'
import { getDoctorScheduleService } from '@/features/appointments/services/factories/doctor-schedule-service.factory'
import type { DoctorScheduleService } from '@/features/appointments/services/contracts/doctor-schedule.service'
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

type QueryMode =
  | 'mySchedule'
  | 'templates'
  | 'templateByDay'
  | 'availabilityByDate'
  | 'availabilityRange'

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return 'No tienes permisos para consultar este horario.'
    }
    if (error.status === 404) {
      return 'No se encontraron datos para los filtros seleccionados.'
    }
    if (error.message.trim()) {
      return error.message
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  return 'No fue posible consultar los horarios en este momento.'
}

export function useDoctorScheduleStore(
  service: DoctorScheduleService = getDoctorScheduleService(),
) {
  const [mode, setMode] = useState<QueryMode>('mySchedule')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)

  const [ownSchedule, setOwnSchedule] = useState<DoctorOwnSchedule | null>(null)
  const [templates, setTemplates] = useState<DoctorScheduleTemplate[]>([])
  const [templateByDay, setTemplateByDay] = useState<DoctorScheduleTemplate | null>(
    null,
  )
  const [availabilityByDate, setAvailabilityByDate] = useState<
    DoctorAvailabilityByDateSlot[]
  >([])
  const [availabilityRange, setAvailabilityRange] =
    useState<DoctorAvailabilityRange | null>(null)

  const clearMessages = useCallback(() => {
    setError(null)
    setSuccessMessage(null)
  }, [])

  const runQuery = useCallback(
    async (action: () => Promise<void>) => {
      setLoading(true)
      setError(null)
      setSuccessMessage(null)
      setHasLoaded(true)
      try {
        await action()
      } catch (caught) {
        setError(toErrorMessage(caught))
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const loadOwnSchedule = useCallback(
    async (query: DoctorOwnScheduleQuery) => {
      await runQuery(async () => {
        const result = await service.getOwnSchedule(query)
        setMode('mySchedule')
        setOwnSchedule(result)
        setSuccessMessage('Agenda propia consultada correctamente.')
      })
    },
    [runQuery, service],
  )

  const loadTemplates = useCallback(
    async (query: DoctorScheduleTemplatesQuery) => {
      await runQuery(async () => {
        const result = await service.listTemplates(query)
        setMode('templates')
        setTemplates(result)
        setSuccessMessage('Plantillas consultadas correctamente.')
      })
    },
    [runQuery, service],
  )

  const loadTemplateByDay = useCallback(
    async (query: DoctorScheduleByDayQuery) => {
      await runQuery(async () => {
        const result = await service.getTemplateByDay(query)
        setMode('templateByDay')
        setTemplateByDay(result)
        setSuccessMessage('Plantilla por día consultada correctamente.')
      })
    },
    [runQuery, service],
  )

  const loadAvailabilityByDate = useCallback(
    async (query: DoctorAvailabilityByDateQuery) => {
      await runQuery(async () => {
        const result = await service.getAvailabilityByDate(query)
        setMode('availabilityByDate')
        setAvailabilityByDate(result)
        setSuccessMessage('Disponibilidad por fecha consultada correctamente.')
      })
    },
    [runQuery, service],
  )

  const loadAvailabilityRange = useCallback(
    async (query: DoctorAvailabilityRangeQuery) => {
      await runQuery(async () => {
        const result = await service.getAvailabilityRange(query)
        setMode('availabilityRange')
        setAvailabilityRange(result)
        setSuccessMessage('Disponibilidad por rango consultada correctamente.')
      })
    },
    [runQuery, service],
  )

  const isEmpty = useMemo(() => {
    if (!hasLoaded || loading) {
      return false
    }
    if (mode === 'mySchedule') {
      const appointmentsCount = ownSchedule?.appointments.length ?? 0
      const templatesCount = ownSchedule?.scheduleTemplates.length ?? 0
      return appointmentsCount === 0 && templatesCount === 0
    }
    if (mode === 'templates') {
      return templates.length === 0
    }
    if (mode === 'templateByDay') {
      return !templateByDay
    }
    if (mode === 'availabilityByDate') {
      return availabilityByDate.length === 0
    }
    return (
      (availabilityRange?.days.reduce((sum, day) => sum + day.slots.length, 0) ?? 0) ===
      0
    )
  }, [
    availabilityByDate.length,
    availabilityRange?.days,
    hasLoaded,
    loading,
    mode,
    ownSchedule?.appointments.length,
    ownSchedule?.scheduleTemplates.length,
    templateByDay,
    templates.length,
  ])

  return {
    mode,
    loading,
    error,
    successMessage,
    hasLoaded,
    isEmpty,
    ownSchedule,
    templates,
    templateByDay,
    availabilityByDate,
    availabilityRange,
    clearMessages,
    loadOwnSchedule,
    loadTemplates,
    loadTemplateByDay,
    loadAvailabilityByDate,
    loadAvailabilityRange,
  }
}
