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
