export type EntidadOption = {
  id: string;
  razon_social: string;
  cobertura?: { descripcion: string } | null;
};

export function getEntidadLabel(option: EntidadOption): string {
  if (option.cobertura?.descripcion) {
    return `${option.razon_social} (${option.cobertura.descripcion})`;
  }
  return option.razon_social;
}
