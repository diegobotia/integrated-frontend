export const DOCUMENTO_TYPES = [
  { value: "CC", label: "CC — Cédula ciudadanía" },
  { value: "TI", label: "TI — Tarjeta identidad" },
  { value: "CE", label: "CE — Cédula extranjería" },
  { value: "PA", label: "PA — Pasaporte" },
];

export const STATUS_OPTIONS = [
  { value: "all", label: "Todos los estados" },
  { value: "processing", label: "En proceso" },
  { value: "completed", label: "Completadas" },
  { value: "error", label: "Con errores" },
  { value: "pending", label: "Pendiente" },
];

export const FILTER_OPTIONS = [
  { label: "Todos", value: "all" },
  { label: "Validado", value: "validado" },
  { label: "Pendiente", value: "pendiente" },
  { label: "Error", value: "error" },
]

export const ROWS_PER_PAGE_OPTIONS = [
  { value: "5", label: "5 filas" },
  { value: "10", label: "10 filas" },
  { value: "20", label: "20 filas" },
  { value: "50", label: "50 filas" },
  { value: "100", label: "100 filas" },
];