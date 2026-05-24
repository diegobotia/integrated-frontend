import { useEffect, useState, useCallback } from 'react'
import { apiClient } from '@/shared/services/httpClient'

export type SpecialistSummary = {
  id: string
  firstName: string
  lastName: string
  fullName: string
  numDoc?: string
  registro?: string
  specialty?: string
  active?: boolean
}

export type SedeSummary = {
  id: number
  nombre: string
}

export type FacilitySummary = {
  id: string
  name?: string
  code?: string
}

export type ConsultorioSummary = {
  id: string
  code: string
  displayName: string
}

export function useAdminLookups() {
  const [specialists, setSpecialists] = useState<SpecialistSummary[]>([])
  const [sedes, setSedes] = useState<SedeSummary[]>([])
  const [facilities, setFacilities] = useState<FacilitySummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSpecialists = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient('/api/v1/admin/specialists?page=0&size=100')
      const data = response.data as any
      const items = Array.isArray(data.content) ? data.content : data
      setSpecialists(
        (items ?? []).map((s: any) => ({
          id: s.id,
          firstName: s.firstName ?? s.first_name ?? '',
          lastName: s.lastName ?? s.last_name ?? '',
          fullName: s.fullName ?? s.full_name ?? `${s.firstName ?? ''} ${s.lastName ?? ''}`.trim(),
          numDoc: s.numDoc ?? s.num_doc,
          registro: s.registro,
          specialty: s.specialty,
          active: s.active,
        })),
      )
    } catch (cause) {
      setError('No fue posible cargar especialistas')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadFacilities = useCallback(async () => {
    try {
      const response = await apiClient('/api/v1/admin/sedes')
      const data = response.data as any
      const items = Array.isArray(data) ? data : data.content ?? []
      const mappedSedes = (items ?? []).map((f: any) => ({
        id: Number(f.id ?? f.sedeId),
        nombre: f.nombre ?? f.name ?? f.razon_social ?? f.displayName ?? '',
      }))
      setSedes(mappedSedes.filter((sede: SedeSummary) => !Number.isNaN(sede.id)))
      setFacilities(
        mappedSedes.map((sede: SedeSummary) => ({
          id: String(sede.id),
          name: sede.nombre,
        })),
      )
    } catch (cause) {
      // silently ignore; publishing can be done by sedeId if needed
    }
  }, [])

  const loadConsultorios = useCallback(async (sedeId: number): Promise<ConsultorioSummary[]> => {
    const response = await apiClient(`/api/v1/admin/sedes/${sedeId}/resources`)
    const data = response.data as any
    const resources = Array.isArray(data?.resources) ? data.resources : []
    return resources
      .filter((resource: any) => resource.resourceType === 'CONSULTORIO' && resource.active !== false)
      .map((resource: any) => ({
        id: resource.id,
        code: resource.code,
        displayName: resource.displayName ?? resource.code,
      }))
  }, [])

  useEffect(() => {
    void loadSpecialists()
    void loadFacilities()
  }, [loadSpecialists, loadFacilities])

  return { specialists, sedes, facilities, loading, error, loadConsultorios, reload: { loadSpecialists, loadFacilities } }
}
