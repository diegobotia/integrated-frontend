import { useCallback, useMemo, useState } from 'react'
import { getAdminPqrsService } from '@/features/appointments/services/factories/admin-pqrs-service.factory'
import type { AdminPqrsService } from '@/features/appointments/services/contracts/admin-pqrs.service'
import { ApiError } from '@/shared/services/httpClient'
import type {
  AdminPqrsDetail,
  AdminPqrsListItem,
  AdminPqrsPage,
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
} from '@/features/appointments/types/admin-pqrs.model'

const EMPTY_PAGE: AdminPqrsPage = {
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
  if (error instanceof ApiError) {
    if (error.status === 400) {
      return 'La solicitud no cumple el formato esperado por el backend.'
    }
    if (error.status === 403) {
      return 'No tienes permisos para gestionar PQRS en este modulo.'
    }
    if (error.status === 404) {
      return 'La PQRS solicitada no fue encontrada.'
    }
    if (error.status === 409) {
      return 'No se pudo actualizar el estado por una regla de negocio.'
    }
    if (error.status >= 500) {
      return 'El backend presento un error interno. Intenta nuevamente en unos minutos.'
    }
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  return 'No fue posible completar la operacion solicitada.'
}

function mapDetailToListItem(detail: AdminPqrsDetail): AdminPqrsListItem {
  return {
    id: detail.id,
    radicado: detail.radicado,
    cedula: detail.cedula,
    tipo: detail.tipo,
    status: detail.status,
    correo: detail.correo,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  }
}

function upsertPqrsInPage(
  page: AdminPqrsPage | null,
  detail: AdminPqrsDetail,
): AdminPqrsPage {
  const current = page ?? EMPTY_PAGE
  const item = mapDetailToListItem(detail)
  const index = current.content.findIndex((candidate) => candidate.id === detail.id)
  if (index < 0) {
    return current
  }

  const content = [...current.content]
  content[index] = item
  return { ...current, content }
}

export function useAdminPqrsStore(service: AdminPqrsService = getAdminPqrsService()) {
  const [listPage, setListPage] = useState<AdminPqrsPage | null>(null)
  const [selectedPqrs, setSelectedPqrs] = useState<AdminPqrsDetail | null>(null)
  const [filters, setFilters] = useState<AdminPqrsSearchFilters | null>(null)
  const [loadingList, setLoadingList] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const clearMessages = useCallback(() => {
    setError(null)
    setSuccessMessage(null)
  }, [])

  const search = useCallback(
    async (nextFilters: AdminPqrsSearchFilters): Promise<void> => {
      setLoadingList(true)
      setError(null)
      setSuccessMessage(null)
      setHasSearched(true)
      setFilters(nextFilters)
      try {
        const page = await service.searchPqrs(nextFilters)
        setListPage(page)

        if (selectedPqrs) {
          const selectedExists = page.content.some((item) => item.id === selectedPqrs.id)
          if (!selectedExists) {
            setSelectedPqrs(null)
          }
        }
      } catch (caught) {
        setError(toErrorMessage(caught))
        setListPage(EMPTY_PAGE)
      } finally {
        setLoadingList(false)
      }
    },
    [selectedPqrs, service],
  )

  const loadDetail = useCallback(
    async (id: string): Promise<AdminPqrsDetail | null> => {
      setLoadingDetail(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const detail = await service.getPqrsById(id)
        setSelectedPqrs(detail)
        setListPage((current) => upsertPqrsInPage(current, detail))
        return detail
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setLoadingDetail(false)
      }
    },
    [service],
  )

  const changeStatus = useCallback(
    async (id: string, status: AdminPqrsStatus): Promise<AdminPqrsDetail | null> => {
      setUpdatingStatus(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const updated = await service.updatePqrsStatus(id, status)
        setSelectedPqrs(updated)
        setListPage((current) => upsertPqrsInPage(current, updated))
        setSuccessMessage('Estado de PQRS actualizado correctamente.')
        return updated
      } catch (caught) {
        setError(toErrorMessage(caught))
        return null
      } finally {
        setUpdatingStatus(false)
      }
    },
    [service],
  )

  const isEmpty = useMemo(() => {
    if (!hasSearched || loadingList) {
      return false
    }
    return (listPage?.content.length ?? 0) === 0
  }, [hasSearched, listPage?.content.length, loadingList])

  return {
    listPage,
    selectedPqrs,
    filters,
    loadingList,
    loadingDetail,
    updatingStatus,
    error,
    successMessage,
    hasSearched,
    isEmpty,
    clearMessages,
    search,
    loadDetail,
    changeStatus,
  }
}
