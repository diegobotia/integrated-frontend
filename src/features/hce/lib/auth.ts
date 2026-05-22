// Adaptado para usar la auth unificada de Supabase.
// Los datos del médico ya no vienen del JWT, se obtienen desde la DB.
// Usar useAuth() del contexto global y getMedicoProfile() para datos específicos.

export interface MedicoSesion {
  medicoId: string
  nombre: string
  apellido: string
  tipoDoc: string
  numDoc: string
  registroHash: string
  especialidad: string
  admin: boolean
}
