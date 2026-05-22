export const HIDEABLE_COLS_HISTORIAL = [
  { key: "fecha",      label: "Fecha radicación" },
  { key: "facturas",   label: "Facturas" },
  { key: "montoTotal", label: "Monto radicado" },
] as const;

export const HIDEABLE_COLS_FACTURAS = [
  { key: "documento", label: "Documento" },
  { key: "fecha",     label: "Fecha" },
  { key: "cufe",      label: "CUFE" },
  { key: "cuv",       label: "CUV" },
] as const;