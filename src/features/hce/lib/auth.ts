export interface MedicoSesion {
  medicoId: string
  nombre: string
  apellido: string
  tipoDoc: string
  numDoc: string
  registroHash: string
  especialidad: string
  especialidades: string[]
  admin: boolean
}