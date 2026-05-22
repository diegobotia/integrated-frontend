import { FileCheck, Shield, Send, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { mockProcessingInvoices } from "@/features/billing/medical-accounts/service/medicalAttentionsData";
import type { StatusCfg } from "@/features/billing/invoice-processing/types/invoice.types";

// ── Step definitions ──────────────────────────────────────────────────────────
export const STEP_CONFIG = [
  {
    key: "dian" as const,
    label: "Validación DIAN",
    icon: FileCheck,
    description: "Validación de factura electrónica ante la DIAN (CUFE)",
  },
  {
    key: "minsalud" as const,
    label: "Validación MinSalud",
    icon: Shield,
    description: "Validación RIPS y estructura ante MinSalud (CUV)",
  },
  {
    key: "ready" as const,
    label: "Listo Para Radicar",
    icon: Send,
    description: "Factura lista para radicación automática en portal ARL",
  },
] as const;

// ── Status visual config ──────────────────────────────────────────────────────
export const STATUS_CONFIG: Record<string, StatusCfg> = {
  pending: {
    ringClass: "border-muted",
    textClass: "text-muted-foreground",
    bgClass: "bg-muted/30",
    borderClass: "border-muted",
    badgeClass: "border-amber-400 text-amber-500 bg-amber-400/10",
    label: "Pendiente",
  },
  processing: {
    ringClass: "border-primary",
    textClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/30",
    badgeClass: "border-blue-400 text-blue-500 bg-blue-400/10",
    label: "En proceso",
  },
  completed: {
    ringClass: "border-emerald-500",
    textClass: "text-emerald-500",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    badgeClass: "border-emerald-400 text-emerald-500 bg-emerald-400/10",
    label: "Completado",
  },
  error: {
    ringClass: "border-destructive",
    textClass: "text-destructive",
    bgClass: "bg-destructive/10",
    borderClass: "border-destructive/30",
    badgeClass: "border-red-400 text-red-500 bg-red-400/10",
    label: "Error",
  },
};

// ── Derived data ──────────────────────────────────────────────────────────────
export const ENTIDAD_LIST = Array.from(
  new Set(mockProcessingInvoices.map((i) => i.entidadName))
).sort();

export const HIDEABLE_COLS = [
  { key: "id", label: "ID Factura" },
  { key: "patientName", label: "Paciente" },
  { key: "patientId", label: "Documento" },
  { key: "entidadName", label: "Entidad" },
  { key: "createdAt", label: "Fecha" },
  { key: "flujo", label: "Flujo" },
  { key: "status", label: "Estado" },
] as const;

export const STATUS_ICON = {
  completed: CheckCircle2,
  error: XCircle,
  processing: Loader2,
  pending: Clock,
};

export const STATUS_COLOR = {
  completed: "text-emerald-500",
  error: "text-destructive",
  processing: "text-blue-500",
  pending: "text-muted-foreground",
};

export const STATUS_BG_LINE = {
  completed: "bg-emerald-500",
  error: "bg-destructive",
  processing: "bg-blue-500",
  pending: "bg-border",
};

export const STATUS_BORDER_L = {
  completed: "border-l-emerald-500",
  error: "border-l-destructive",
  processing: "border-l-blue-500",
  pending: "border-l-border",
};

export const OVERALL_BADGE_CLS = {
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  error: "bg-destructive/10 text-destructive border-destructive/30",
  processing: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  pending: "bg-muted/60 text-muted-foreground border-border",
};

export const OVERALL_CIRCLE = {
  completed: "border-emerald-500",
  error: "border-destructive",
  processing: "border-blue-500",
  pending: "border-border",
};

export const CIRCLE_PX = 68;
export const TOOLTIP_W = 320;