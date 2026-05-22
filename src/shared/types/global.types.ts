export type SortDir = "asc" | "desc";
export type SortCol = "patientName" | "patientId" | "arlName" | "date" | "totalAmount";

export type DepartamentoConMunicipios = {
  codigo: string;
  nombre: string;
  municipio: MunicipioMap[];
};

export type Municipio = DepartamentoConMunicipios["municipio"][number];

export type RawDepartamentoConMunicipios = {
  codigo: string;
  nombre: string;
  municipio: MunicipioMap[] | [MunicipioMap[]];
};

export type ZonaTerritorial = {
  cod: string;
  descripcion: string;
};

export type MunicipioMap = {
  cod: string;
  nombre: string;
};

export type MunicipioMapBase = {
  cod: string;
  nombre: string;
  cod_departamento: DepartamentoMap;
};

export type DepartamentoMap = {
  codigo: string;
  nombre: string;
};

export type TipoIdentificacion = {
  codigo: string;
  descripcion: string;
};

export type Direccion = {
  municipio: MunicipioMapBase;
  barrio: string;
  detalle: string;
};

export type Contacto = {
  email: string;
  telefono: string;
};

export type CommonOption = {
  id: string;
  descripcion: string;
};

export type Genero = CommonOption;
export type EstadoCivil = CommonOption;
export type Ocupacion = CommonOption;
export type GrupoSanguineo = CommonOption;
export type Escolaridad = CommonOption;
export type Pais = CommonOption;

export type TipoUsuario = {
  cod: string;
  descripcion: string;
};

export type TipoRecaudo = {
  codigo: string;
  descripcion: string;
};

export type CommonReference = {
  id: string;
  descripcion: string;
}

export type Options = {
  departamentosConMunicipios: DepartamentoConMunicipios[];
  departamentosOptions: { value: string; label: string }[];
  municipiosOptions: MunicipioMapBase[];
  tiposIdentificacion: TipoIdentificacion[];
  paises: Pais[];
  escolaridades: Escolaridad[];
  gruposSanguineos: GrupoSanguineo[];
  ocupaciones: Ocupacion[];
  estadosCivil: EstadoCivil[];
  generos: Genero[];
  tiposUsuario: TipoUsuario[];
  tiposRecaudo: TipoRecaudo[];
  estratos: CommonOption[];
  parentesco: CommonOption[];
};