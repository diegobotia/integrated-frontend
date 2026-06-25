import { useEffect, useState, useCallback } from 'react'
import { appointmentsApiClient } from '@/features/appointments/services/appointmentsClient'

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

const IS_APPOINTMENTS_SCHEDULES_MOCK =
  process.env.NEXT_PUBLIC_APPOINTMENTS_SCHEDULES_MOCK !== 'false'

const MOCK_SPECIALISTS: SpecialistSummary[] = [
  {
    id: '123',
    firstName: 'Medico',
    lastName: 'Mock',
    fullName: 'Medico Mock',
    specialty: 'General',
    active: true,
  },
  {
    id: 'usr-doctor-1',
    firstName: 'Doctor',
    lastName: 'Demo',
    fullName: 'Doctor Demo',
    specialty: 'Medicina Interna',
    active: true,
  },
]

export type CatalogItem = {
  code: string
  displayName: string
  version: number
}

export function useAdminLookups() {
  const [specialists, setSpecialists] = useState<SpecialistSummary[]>([])
  const [sedes, setSedes] = useState<SedeSummary[]>([])
  const [facilities, setFacilities] = useState<FacilitySummary[]>([])
  const [specialties, setSpecialties] = useState<CatalogItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSpecialists = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await appointmentsApiClient<any>('/api/v1/admin/specialists?page=0&size=100')
      const data = response.data
      const items = Array.isArray(data.content) ? data.content : data
      const mapped = (items ?? []).map((s: any) => ({
          id: s.id,
          firstName: s.firstName ?? s.first_name ?? '',
          lastName: s.lastName ?? s.last_name ?? '',
          fullName: s.fullName ?? s.full_name ?? `${s.firstName ?? ''} ${s.lastName ?? ''}`.trim(),
          numDoc: s.numDoc ?? s.num_doc,
          registro: s.registro,
          specialty: s.specialty,
          active: s.active,
        }))
      if (mapped.length === 0 && IS_APPOINTMENTS_SCHEDULES_MOCK) {
        setSpecialists(MOCK_SPECIALISTS)
        return
      }
      setSpecialists(mapped)
    } catch (cause) {
      if (IS_APPOINTMENTS_SCHEDULES_MOCK) {
        setSpecialists(MOCK_SPECIALISTS)
        return
      }
      setError('No fue posible cargar especialistas')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadFacilities = useCallback(async () => {
    try {
      const response = await appointmentsApiClient<any>('/api/v1/admin/sedes')
      const data = response.data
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

  const loadSpecialties = useCallback(async (): Promise<CatalogItem[]> => {
    try {
      const response = await appointmentsApiClient<any>('/api/v1/catalogs/specialties')
      const items: CatalogItem[] = (response.data ?? []).map((item: any) => ({
        code: item.code ?? item.codigo,
        displayName: item.displayName ?? item.nombre ?? item.code,
        version: item.version ?? 0,
      }))
      setSpecialties(items)
      return items
    } catch {
      return []
    }
  }, [])

  const loadConsultorios = useCallback(async (sedeId: number): Promise<ConsultorioSummary[]> => {
    const response = await appointmentsApiClient<any>(`/api/v1/admin/sedes/${sedeId}/resources`)
    const data = response.data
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

  return { specialists, sedes, facilities, specialties, loading, error, loadConsultorios, loadSpecialties, reload: { loadSpecialists, loadFacilities } }
}
