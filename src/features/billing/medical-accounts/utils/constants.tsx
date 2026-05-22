export const MOTIVO_MAX = 300;

export const STATUS_CONFIG: Record<string, { label: string; badgeClass: string }> = {
  pending_billing: {
    label: "Pendiente",
    badgeClass: "bg-amber-400/10 text-amber-500 border-amber-400",
  },
  billed: {
    label: "Facturada",
    badgeClass: "bg-emerald-400/10 text-emerald-500 border-emerald-400",
  },
  processing: {
    label: "En proceso",
    badgeClass: "bg-blue-400/10 text-blue-500 border-blue-400",
  },
  error: {
    label: "Error",
    badgeClass: "bg-red-400/10 text-red-500 border-red-400",
  },
};

export const HIDEABLE_COLS = [
  { key: "patientId",   label: "Documento"   },
  { key: "entidadName",     label: "Entidad"         },
  { key: "date",        label: "Fecha"       },
  { key: "diagnosis",   label: "Diagnóstico" },
  { key: "totalAmount", label: "Monto"       },
  { key: "status",      label: "Estado"      },
] as const;

export const COL_KEY = "attentionsTable_visibleCols";