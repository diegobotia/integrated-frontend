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
  grupo_servicio: GrupoServicio;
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
  entidad: string;
  precio: number;
  nota: string | null;
  id_servicio?: string;
};

export type ProcedimientoRecord = {
  id: string;
  nombre_interno: string;
  codigo_interno: string;
  detalle: string | null;
  tiene_sesiones?: boolean | null;
  esta_activo?: boolean;
  servicio_data: ServiciosHabilitadosOptions;
  cups_data: CupsOption;
  tarifas?: TarifaRecord[] | null;
};

export type ProcedimientoFilters = {
  search: string;
  servicio: string;
  entidad: string;
};

export type ProcedimientoListResponse = {
  items: ProcedimientoRecord[];
  total: number;
};

export type ProcedimientoFormValues = {
  codigo_interno: string;
  nombre_interno: string;
  detalle: string;
  tiene_sesiones?: boolean;
  cod_servicio: string;
  cups: string;
  tarifas: TarifaDraft[];
};

export type CupFormValues = {
  cups: string;
  descripcion: string;
  categoria: string;
};
