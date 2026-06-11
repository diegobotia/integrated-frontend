export type Rol = {
  id: string;
  nombre: string;
  descripcion: string | null;
};

export type Usuario = {
  id: string;
  email: string;
  name: string | null;
  role: Rol;
  passwordChangeRequired: boolean;
  estaActivo: boolean;
  createdAt: string;
};

export type UsuarioFormValues = {
  email: string;
  name: string;
  role_id: string;
  password: string;
  nombre?: string;
  apellido?: string;
  numDoc?: string;
  tipoDoc?: string;
  registro?: string;
  especialidad?: string;
};

export type UsuarioEditFormValues = {
  name: string;
  role_id: string;
};

export type UsuarioListResponse = {
  content: Usuario[];
  totalElements: number;
};
