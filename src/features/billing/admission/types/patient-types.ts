import type { TipoIdentificacion, Direccion, Contacto, CommonReference } from "@/shared/types/global.types";

export type PacienteShort = {
  id: string;
  nombre: string;
  num_identificacion: string;
  tipo_identificacion: string;
  fecha_nacimiento: string;
  genero: string;
  estado_civil: string;
  ocupacion: string;
  direccion: Direccion;
  contacto: Contacto;
  grupo_sanguineo: string;
  escolaridad: string;
  pais_origen: string;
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
};