import type { TipoIdentificacion, Direccion, Contacto } from "@/shared/types/global.types";

export type PacienteShort = {
  id: string;
  nombre: string;
  num_identificacion: string;
  cod_tipo_identificacion: string;
  fecha_nacimiento: string;
  id_genero: string;
  id_estado_civil: string;
  id_ocupacion: string;
  id_direccion: string;
  id_contacto: string;
  id_grupo_sanguineo: string;
  id_escolaridad: string;
  id_pais_origen: string;
  estrato: number;
}

export type PacienteFull = {
  id: string;
  nombre: string;
  num_identificacion: string;
  tipo_identificacion: TipoIdentificacion;
  fecha_nacimiento: string;
  genero: CommonReference;
  estado_civil: CommonReference;
  ocupacion: CommonReference;
  direccion: Direccion;
  contacto: Contacto;
  grupo_sanguineo: CommonReference;
  escolaridad: CommonReference;
  pais_origen: CommonReference;
  estrato: number;
}

export type CommonReference = {
  id: string;
  descripcion: string;
}