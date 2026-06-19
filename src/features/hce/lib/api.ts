import axios from 'axios'
import { HistoriaClinica, ControlConsulta, Admision, Paciente, MedicoOpcion } from '@/features/hce/types/historia'
import { tokenStorage } from '@/shared/services/httpClient'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      tokenStorage.remove()
      if (typeof window !== 'undefined') window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const historiaApi = {
  getAll: (buscar?: string) =>
    api.get<HistoriaClinica[]>('/api/historias', { params: buscar ? { buscar } : {} }),
  getById: (id: string) => api.get<HistoriaClinica>(`/api/historias/${id}`),
  getByPaciente: (pacienteId: string) =>
    api.get<HistoriaClinica>(`/api/historias/paciente/${pacienteId}`),
  create: (historia: HistoriaClinica) =>
    api.post<HistoriaClinica>(`/api/historias?estado=${historia.estado || 'GRABADA'}`, historia),
  update: (id: string, historia: HistoriaClinica) =>
    api.put<HistoriaClinica>(`/api/historias/${id}?estado=${historia.estado || 'GRABADA'}`, historia),
  cerrar: (id: string) => api.patch(`/api/historias/${id}/cerrar`),
  delete: (id: string) => api.delete(`/api/historias/${id}`),
}

export const controlApi = {
  getByHistoria: (historiaId: string) =>
    api.get<ControlConsulta[]>(`/api/controles/historia/${historiaId}`),
  getById: (id: string) => api.get<ControlConsulta>(`/api/controles/${id}`),
  create: (historiaId: string, control: ControlConsulta) =>
    api.post<ControlConsulta>(
      `/api/controles?historiaId=${historiaId}&estado=${control.estado || 'GRABADA'}`, control),
  update: (id: string, control: ControlConsulta) =>
    api.put<ControlConsulta>(
      `/api/controles/${id}?estado=${control.estado || 'GRABADA'}`, control),
  cerrar: (id: string) => api.patch(`/api/controles/${id}/cerrar`),
}

export const admisionApi = {
  getPendientes: () => api.get<Admision[]>('/api/admisiones/pendientes'),
  getById: (id: string) => api.get<Admision>(`/api/admisiones/${id}`),
}

export const pacienteApi = {
  getById: (id: string) => api.get<Paciente>(`/api/pacientes/${id}`),
  buscar: (q: string) => api.get<Paciente[]>(`/api/pacientes?buscar=${q}`),
}

// Nuevo — lista de médicos para juntas médicas
export const medicoApi = {
  listar: () => api.get<MedicoOpcion[]>('/api/medicos'),
}