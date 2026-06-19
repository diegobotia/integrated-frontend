import type { AdminPqrsService } from '@/features/appointments/services/contracts/admin-pqrs.service'
import type {
  AdminPqrsDetail,
  AdminPqrsListItem,
  AdminPqrsPage,
  AdminPqrsSearchFilters,
  AdminPqrsStatus,
} from '@/features/appointments/types/admin-pqrs.model'

const MOCK_PQRS: AdminPqrsDetail[] = [
  {
    id: 'a4fd4f6b-d792-4f03-853f-0ad47eec8f01',
    radicado: 'PQRS-2026-000101',
    cedula: '1032456789',
    tipo: 'QUEJA',
    status: 'EN_REVISION',
    correo: 'maria.gomez@example.com',
    createdAt: '2026-05-12T10:15:00Z',
    updatedAt: '2026-05-13T09:40:00Z',
    descripcion:
      'Presento una queja por demoras prolongadas en la asignacion de cita especializada.',
    nombres: 'Maria Gomez',
    telefono: '3001112233',
    metadata: '{"source":"mock-seed","channel":"web"}',
  },
  {
    id: 'b27e17da-4ac7-41ad-b4f8-66fe0a36e2f2',
    radicado: 'PQRS-2026-000102',
    cedula: '52789413',
    tipo: 'PETICION',
    status: 'CREADO',
    correo: 'carlos.lopeza@example.com',
    createdAt: '2026-05-18T08:00:00Z',
    updatedAt: null,
    descripcion:
      'Solicito ampliar el horario de atencion para consultas de control en jornada nocturna.',
    nombres: 'Carlos Lopez',
    telefono: null,
    metadata: '{"source":"mock-seed","priority":"normal"}',
  },
  {
    id: '1f9e3f95-2ef7-4c9b-b50d-cad77ae4d9a3',
    radicado: 'PQRS-2026-000103',
    cedula: '80123456',
    tipo: 'RECLAMO',
    status: 'RESPONDIDO',
    correo: 'ana.suarez@example.com',
    createdAt: '2026-05-20T14:30:00Z',
    updatedAt: '2026-05-21T11:10:00Z',
    descripcion:
      'Reclamo por inconsistencia en la autorizacion de terapia fisica reportada por admisiones.',
    nombres: 'Ana Suarez',
    telefono: '3114567890',
    metadata: '{"source":"mock-seed","responseOwner":"admin"}',
  },
  {
    id: '9a5f8b8f-a4b8-4f2c-a102-a86f7219f7b4',
    radicado: 'PQRS-2026-000104',
    cedula: '1144578899',
    tipo: 'SUGERENCIA',
    status: 'CERRADO',
    correo: 'jorge.mendez@example.com',
    createdAt: '2026-05-22T16:45:00Z',
    updatedAt: '2026-05-23T08:20:00Z',
    descripcion:
      'Sugiero incluir un modulo de seguimiento de estado en tiempo real para los usuarios.',
    nombres: 'Jorge Mendez',
    telefono: '3209876543',
    metadata: '{"source":"mock-seed","closedReason":"accepted"}',
  },
]

function toListItem(detail: AdminPqrsDetail): AdminPqrsListItem {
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

function cloneItem(detail: AdminPqrsDetail): AdminPqrsDetail {
  return { ...detail }
}

export class AdminPqrsMockService implements AdminPqrsService {
  private items: AdminPqrsDetail[] = MOCK_PQRS.map(cloneItem)

  async searchPqrs(filters: AdminPqrsSearchFilters): Promise<AdminPqrsPage> {
    const page = Math.max(0, filters.page ?? 0)
    const size = Math.max(1, Math.min(100, filters.size ?? 20))

    const filtered = this.items
      .filter((item) => (filters.status ? item.status === filters.status : true))
      .filter((item) => (filters.tipo ? item.tipo === filters.tipo : true))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const offset = page * size
    const content = filtered.slice(offset, offset + size).map(toListItem)
    const totalElements = filtered.length
    const totalPages = totalElements === 0 ? 0 : Math.ceil(totalElements / size)

    return { content, page, size, totalElements, totalPages }
  }

  async getPqrsById(id: string): Promise<AdminPqrsDetail> {
    const found = this.items.find((item) => item.id === id)
    if (!found) {
      throw new Error('PQRS mock no encontrada con el id suministrado.')
    }
    return cloneItem(found)
  }

  async updatePqrsStatus(
    id: string,
    status: AdminPqrsStatus,
  ): Promise<AdminPqrsDetail> {
    const index = this.items.findIndex((item) => item.id === id)
    if (index < 0) {
      throw new Error('PQRS mock no encontrada para actualizar estado.')
    }

    const current = this.items[index]
    if (current.status === 'CERRADO') {
      throw new Error('La PQRS mock ya esta cerrada y no puede cambiar de estado.')
    }

    const updated: AdminPqrsDetail = {
      ...current,
      status,
      updatedAt: new Date().toISOString(),
    }
    this.items[index] = updated
    return cloneItem(updated)
  }
}

export const adminPqrsMockService = new AdminPqrsMockService()
