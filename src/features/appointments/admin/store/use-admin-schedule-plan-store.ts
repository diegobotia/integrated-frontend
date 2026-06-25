import { useCallback, useMemo, useState } from 'react'
import { getAdminSchedulePlanService } from '@/features/appointments/services/factories/admin-schedule-plan-service.factory'
import type { AdminSchedulePlanService } from '@/features/appointments/services/contracts/admin-schedule-plan.service'
import type {
  AdminCreateSchedulePlanBlockForm,
  AdminCreateSchedulePlanDraftForm,
  AdminSchedulePlan,
  AdminSchedulePlanPage,
  AdminSchedulePlanSearchFilters,
} from '@/features/appointments/types/admin-schedule-plan.model'

const EMPTY_PAGE: AdminSchedulePlanPage = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
}

function toErrorMessage(error: unknown): string {
  if (!error) {
    return 'Error desconocido al procesar la solicitud.'
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  return 'No fue posible completar la operación solicitada.'
}

function upsertPlanInPage(
  page: AdminSchedulePlanPage | null,
  plan: AdminSchedulePlan,
): AdminSchedulePlanPage {
  const current = page ?? EMPTY_PAGE
  const index = current.content.findIndex((item) => item.id === plan.id)
  if (index >= 0) {
    const next = [...current.content]
    next[index] = plan
    return { ...current, content: next }
  }
  return {
    ...current,
    content: [plan, ...current.content],
    totalElements: current.totalElements + 1,
  }
}

export function useAdminSchedulePlanStore(
  service: AdminSchedulePlanService = getAdminSchedulePlanService(),
) {
  const [plansPage, setPlansPage] = useState<AdminSchedulePlanPage | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<AdminSchedulePlan | null>(null)
  const [lastSearchFilters, setLastSearchFilters] =
    useState<AdminSchedulePlanSearchFilters | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const clearMessages = useCallback(() => {
    setError(null)
    setSuccessMessage(null)
  }, [])

  const loadPlans = useCallback(
    async (filters: AdminSchedulePlanSearchFilters) => {
      setLoading(true)
      setError(null)
      setSuccessMessage(null)
      setHasSearched(true)
      setLastSearchFilters(filters)
      try {
        const page = await service.searchPlans(filters)
        setPlansPage(page)
      } catch (caught) {
        setError(toErrorMessage(caught))
      } finally {
        setLoading(false)
      }
    },
    [service],
  )

  const refreshLastSearch = useCallback(async () => {
    if (!lastSearchFilters) {
      return
    }
    await loadPlans(lastSearchFilters)
  }, [lastSearchFilters, loadPlans])

  const loadPlanDetail = useCallback(
    async (planId: string) => {
      setLoading(true)
      setError(null)
      try {
        const plan = await service.getById(planId)
        setSelectedPlan(plan)
        setPlansPage((current) => upsertPlanInPage(current, plan))
      } catch (caught) {
        setError(toErrorMessage(caught))
      } finally {
        setLoading(false)
      }
    },
    [service],
  )

  const createDraftPlan = useCallback(
    async (input: AdminCreateSchedulePlanDraftForm) => {
      setSubmitting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const created = await service.createDraftPlan(input)
        setSelectedPlan(created)
        setPlansPage((current) => upsertPlanInPage(current, created))
        setSuccessMessage('Plan borrador creado correctamente.')
        return created
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [service],
  )

  const addBlock = useCallback(
    async (planId: string, input: AdminCreateSchedulePlanBlockForm) => {
      setSubmitting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const updated = await service.addBlock(planId, input)
        setSelectedPlan(updated)
        setPlansPage((current) => upsertPlanInPage(current, updated))
        setSuccessMessage('Bloque agregado correctamente al plan.')
        return updated
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [service],
  )

  const publishPlan = useCallback(
    async (
      input: { planId: string; sedeId: number },
      reloadFilters?: AdminSchedulePlanSearchFilters,
    ) => {
      setSubmitting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const published = await service.publishPlan(input)
        const filters: AdminSchedulePlanSearchFilters =
          reloadFilters ??
          lastSearchFilters ?? {
            specialistId: published.specialistId,
            startDate: published.startDate,
            endDate: published.endDate,
          }

        setLastSearchFilters(filters)
        setHasSearched(true)

        const [page, freshPlan] = await Promise.all([
          service.searchPlans(filters),
          service.getById(published.id),
        ])
        setPlansPage(page)
        setSelectedPlan(freshPlan)
        setSuccessMessage('Plan publicado correctamente.')
        return freshPlan
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [lastSearchFilters, service],
  )

  const unpublishPlan = useCallback(
    async (planId: string) => {
      setSubmitting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const unpublished = await service.unpublishPlan(planId)
        setSelectedPlan(unpublished)
        setPlansPage((current) => upsertPlanInPage(current, unpublished))
        setSuccessMessage('Plan despublicado correctamente.')
        return unpublished
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [service],
  )

  const updatePlan = useCallback(
    async (planId: string, input: AdminCreateSchedulePlanDraftForm) => {
      setSubmitting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const updated = await service.updatePlan(planId, input)
        setSelectedPlan(updated)
        setPlansPage((current) => upsertPlanInPage(current, updated))
        setSuccessMessage('Plan actualizado correctamente.')
        return updated
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setSubmitting(false)
      }
    },
    [service],
  )

  const isEmpty = useMemo(() => {
    if (!hasSearched || loading) {
      return false
    }
    return (plansPage?.content.length ?? 0) === 0
  }, [hasSearched, loading, plansPage?.content.length])

  return {
    plansPage,
    selectedPlan,
    loading,
    submitting,
    error,
    successMessage,
    hasSearched,
    isEmpty,
    clearMessages,
    loadPlans,
    refreshLastSearch,
    loadPlanDetail,
    createDraftPlan,
    addBlock,
    publishPlan,
    unpublishPlan,
    updatePlan,
  }
}
