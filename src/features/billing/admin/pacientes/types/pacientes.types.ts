
export interface Paciente {
  id: string;
  nombres: string;
  apellidos: string;
  numIdentificacion: string;
  codTipoIdentificacion: string;
  tipoIdentificacion?: string;
  nombreTipoIdentificacion?: string;
  fechaNacimiento: string;
  genero: string;
  estadoCivil: string;
  ocupacion: string;
  grupoSanguineo: string;
  escolaridad: string;
  estrato: number;
  paisOrigen: string;
  municipio: string;
  departamento: string;
  zonaTerritorial: string;
  direccionDetalle: string;
  barrio: string;
  email: string;
  telefono: string;
  direccionId?: string;
  contactoId?: string;
  idEntidad?: string | null;
  nombreEntidad?: string | null;
}

export interface PacienteFormValues {
  nombres: string;
  apellidos: string;
  numIdentificacion: string;
  codTipoIdentificacion: string;
  fechaNacimiento: string;
  idGenero: string;
  idEstadoCivil: string;
  idOcupacion: string;
  idGrupoSanguineo: string;
  idEscolaridad: string;
  estrato: number;
  idPaisOrigen: number;
  idEntidad?: string | null;
  direccion: {
    codMunicipio: string;
    codZonaTerritorial: string;
    detalle: string;
    barrio: string;
  };
  contacto: {
    email: string;
    telefono: string;
  };
}

export interface PacienteListResponse {
  content: Paciente[];
  totalElements: number;
  totalPages: number;
}
