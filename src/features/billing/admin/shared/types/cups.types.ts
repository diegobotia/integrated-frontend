/**
 * CUPS (Clasificación Única de Procedimientos y Servicios)
 * Shared types for CUPS search and selection across admin features
 */

export interface CupsResult {
  cups: string;
  descripcion: string;
  categoria_rips: string;
}

export type CupsSearchResult = CupsResult[];

export interface BackendCupsResult {
  cups: string;
  descripcion: string;
  categoriaRips: { codigo: string; descripcion: string } | null;
}
