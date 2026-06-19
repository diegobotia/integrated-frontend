export type Rol = {
  id: string;
  nombre: string;
  descripcion: string | null;
};

export type Usuario = {
  id: string;
  email: string;
  name: string | null;
  role_id: string;
  rol?: Rol;
  password_change_required: boolean;
  esta_activo: boolean;
  created_at: string;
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
  items: Usuario[];
  total: number;
};
