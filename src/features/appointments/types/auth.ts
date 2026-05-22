export type Role = 'DOCTOR' | 'ADMIN'

export interface AuthCredentials {
  username: string
  pin: string
}

export interface SessionUser {
  id: string
  fullName: string
  username: string
  role: Role
}
