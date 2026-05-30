// ─── Tipos Base ────────────────────────────────────────────────────────────

export type TipoUsuario = {
  cod: string;
  descripcion: string;
};

export type ResponsabilidadTributaria = {
  codigo: string;
  descripcion: string;
};

export type Departamento = {
  codigo: string;
  nombre: string | null;
  municipios?: Municipio[];
};

export type Municipio = {
  cod: string;
  nombre: string | null;
  cod_departamento: string | null;
};

export type ZonaTerritorial = {
  cod: string;
  descripcion: string | null;
};

// ─── Relaciones de Entidad ─────────────────────────────────────────────────

export type Contacto = {
  email: string | null;
  telefono: string | null;
};

export type Direccion = {
  cod_municipio: string | null;
  cod_zona_territorial: string | null;
  detalle: string | null;
  barrio: string | null;
};

// ─── Entidad (con relaciones pobladas) ──────────────────────────────────────

export type Entidad = {
  id: string;
  num_identificacion: string | null;
  digito_verificacion: string | null;
  razon_social: string;
  id_tipo_usuario: string | null;
  cod_responsabilidad_tributaria: string | null;
  tipo_facturacion: "POR_SESION" | "ACUMULADO";
  esta_activo: boolean;
  id_direccion: string | null;
  id_contacto: string | null;
  tipo_usuario?: TipoUsuario;
  direccion?: Direccion;
  contacto?: Contacto;
};

// ─── Formulario ────────────────────────────────────────────────────────────

export type EntidadFormValues = {
  // Datos básicos
  num_identificacion: string;
  digito_verificacion?: string;
  razon_social: string;
  id_tipo_usuario?: string;
  cod_responsabilidad_tributaria?: string;
  tipo_facturacion?: "POR_SESION" | "ACUMULADO";

  // Dirección
  cod_departamento?: string;
  cod_municipio?: string;
  cod_zona_territorial?: string;
  detalle?: string;
  barrio?: string;

  // Contacto
  email?: string;
  telefono?: string;
};

export type EntidadListResponse = {
  items: Entidad[];
  total: number;
};
