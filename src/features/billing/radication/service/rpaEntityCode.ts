const ERP_TO_ENTIDAD_CODIGO: Record<string, string> = {
  "seguros-bolivar": "BOLIVAR",
};

export function getEntidadCodigoByErpId(erpId: string): string | null {
  return ERP_TO_ENTIDAD_CODIGO[erpId] ?? null;
}

export function isEntidadConfigurada(erpId: string): boolean {
  return !!ERP_TO_ENTIDAD_CODIGO[erpId];
}
