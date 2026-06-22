import axios from 'axios'
import {
  HistoriaClinica, ControlConsulta, Admision, Paciente, MedicoOpcion,
  EvolucionTerapia, PlanCasero, PlanCaseroAsignado, PlanCaseroPdf, AdjuntoClinico,
  NotaAclaratoria,
} from '@/features/hce/types/historia'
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
  consultasAnteriores: (pacienteId: string) =>
    api.get<ControlConsulta[]>(`/api/historias/paciente/${pacienteId}/consultas-anteriores`),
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
export const insumoApi = {
  buscar: (q: string) => api.get<any[]>('/api/insumos', { params: { q } }),
}

export const medicoApi = {
  listar: () => api.get<MedicoOpcion[]>('/api/medicos'),
}

export const terapiaApi = {
  getByControl: (controlId: string) =>
    api.get<EvolucionTerapia[]>(`/api/evoluciones-terapia/control/${controlId}`),
  create: (evolucion: EvolucionTerapia) =>
    api.post<EvolucionTerapia>('/api/evoluciones-terapia', evolucion),
  update: (id: string, evolucion: EvolucionTerapia) =>
    api.put<EvolucionTerapia>(`/api/evoluciones-terapia/${id}`, evolucion),
  delete: (id: string) => api.delete(`/api/evoluciones-terapia/${id}`),
}

export const planesCaserosApi = {
  listar: () => api.get<PlanCasero[]>('/api/planes-caseros'),
  listarPdfs: () => api.get<PlanCaseroPdf[]>('/api/planes-caseros/pdfs'),
  asignadosPorControl: (controlId: string) =>
    api.get<PlanCaseroAsignado[]>(`/api/planes-caseros/asignados/control/${controlId}`),
  asignar: (payload: PlanCaseroAsignado) =>
    api.post<PlanCaseroAsignado>('/api/planes-caseros/asignar', payload),
  asignarPdf: (payload: PlanCaseroAsignado) =>
    api.post<PlanCaseroAsignado>('/api/planes-caseros/asignar-pdf', payload),
  pdfUrl: (id: string) => `${api.defaults.baseURL}/api/planes-caseros/asignados/${id}/pdf`,
  pdfArchivoUrl: (archivo: string) => `${api.defaults.baseURL}/api/planes-caseros/pdfs/${encodeURIComponent(archivo)}`,
}

export const antecedentesHistoriasApi = {
  getAntecedentesHistoriasPorDocumento: (documento: string) =>
    api.get<any[]>('/api/historias/antecedentes', { params: { documento } }),
  getDetalleAntecedenteControl: (controlId: string) =>
    api.get<any>(`/api/historias/antecedentes/control/${controlId}`),
}

export const adjuntosApi = {
  porHistoria: (historiaId: string) =>
    api.get<AdjuntoClinico[]>(`/api/adjuntos/historia/${historiaId}`),
  porControl: (controlId: string) =>
    api.get<AdjuntoClinico[]>(`/api/adjuntos/control/${controlId}`),
  upload: (payload: {
    file: File
    historiaId?: string
    controlId?: string
    tipo: string
    observacion?: string
    subidoPor?: string
  }) => {
    const form = new FormData()
    form.append('file', payload.file)
    if (payload.historiaId) form.append('historiaId', payload.historiaId)
    if (payload.controlId) form.append('controlId', payload.controlId)
    form.append('tipo', payload.tipo)
    if (payload.observacion) form.append('observacion', payload.observacion)
    if (payload.subidoPor) form.append('subidoPor', payload.subidoPor)
    return api.post<AdjuntoClinico>('/api/adjuntos', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  descargarUrl: (id: string) => `${api.defaults.baseURL}/api/adjuntos/${id}/descargar`,
}

export const notasAclaratoriasApi = {
  porHistoria: (historiaId: string) =>
    api.get<NotaAclaratoria[]>(`/api/notas-aclaratorias/historia/${historiaId}`),
  crear: (payload: NotaAclaratoria) =>
    api.post<NotaAclaratoria>('/api/notas-aclaratorias', payload),
}
