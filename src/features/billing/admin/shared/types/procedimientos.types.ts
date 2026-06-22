type CommonReference = {
  codigo: string;
  descripcion: string;
};

export type GrupoServicio = CommonReference;
export type CategoriaRips = CommonReference;

export type EntidadOption = {
  id: string;
  razon_social: string;
  sigla: string;
  cobertura?: { descripcion: string } | null;
};

export type ServicioHabilitado = {
  codigo: string;
  descripcion: string | null;
  cod_grupo_servicio: number;
  grupo_servicio?: GrupoServicio[] | null;
};

export type CupsOption = {
  cups: number;
  descripcion: string;
  categoria: CategoriaRips[] | null;
};

export type ServiciosHabilitadosOptions = {
  codigo: string;
  descripcion: string | null;
  grupoServicio: GrupoServicio;
};

export type TarifaDraft = {
  tempId: string;
  entidadId: string;
  entidadSigla: string;
  entidadNombre: string;
  precio: number;
  nota: string;
};

export type TarifaRecord = {
  id: string;
  entidadId: string;
  precio: number;
  nota: string | null;
  id_servicio?: string;
};

export type ProcedimientoRecord = {
  id: string;
  nombreInterno: string;
  codigoInterno: string;
  detalle: string | null;
  tieneSesiones?: boolean | null;
  requiereConsentimiento?: boolean;
  estaActivo?: boolean;
  servicioHabilitado: ServiciosHabilitadosOptions;
  cups: CupsOption;
  tarifas?: TarifaRecord[] | null;
};

export type ProcedimientoFilters = {
  search: string;
  servicio: string;
  entidad: string;
};

export type ProcedimientoListResponse = {
  content: ProcedimientoRecord[];
  totalElements: number;
};

export type ProcedimientoFormValues = {
  codigo_interno: string;
  nombre_interno: string;
  detalle: string;
  tiene_sesiones?: boolean;
  requiere_consentimiento?: boolean;
  cod_servicio: string;
  cups: string;
  tarifas: TarifaDraft[];
};

export type CupFormValues = {
  cups: string;
  descripcion: string;
  categoria: string;
};
