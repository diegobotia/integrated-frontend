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

// ─── Entidad (con relaciones anidadas desde el backend) ─────────────────────

export type Entidad = {
  id: string;
  numIdentificacion: string | null;
  digitoVerificacion: string | null;
  razonSocial: string;
  codTipoIdentificacion: string;
  codCobertura: string | null;
  tipoFacturacion: "POR_SESION" | "ACUMULADO";
  estaActivo: boolean;
  numeroContrato: string | null;
  esPoliza: boolean;
  tipoUsuario: { cod: string; descripcion: string } | null;
  tipoResponsabilidadTributaria: { codigo: string; descripcion: string } | null;
  direccion: {
    id: string;
    detalle: string | null;
    barrio: string | null;
    codDepartamento: string;
    codMunicipio: string;
    codZonaTerritorial: string;
    departamentoNombre: string;
    municipioNombre: string;
    zonaTerritorialDescripcion: string;
  } | null;
  contacto: {
    id: string;
    email: string | null;
    telefono: string | null;
  } | null;
};

// ─── Formulario ────────────────────────────────────────────────────────────

export type EntidadFormValues = {
  num_identificacion: string;
  digito_verificacion?: string;
  razon_social: string;
  id_tipo_usuario?: string;
  cod_responsabilidad_tributaria?: string;
  tipo_facturacion?: "POR_SESION" | "ACUMULADO";

  cod_departamento?: string;
  cod_municipio?: string;
  cod_zona_territorial?: string;
  detalle?: string;
  barrio?: string;

  email?: string;
  telefono?: string;
};

export type EntidadListResponse = {
  content: Entidad[];
  totalElements: number;
};
