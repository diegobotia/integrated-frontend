import type { ProcessingInvoice } from "@/features/billing/medical-accounts/types/attentions.types";
import type { OverallStatus } from "@/features/billing/invoice-processing/types/invoice.types";

export function overallStatus(inv: ProcessingInvoice): OverallStatus {
  const vals = Object.values(inv.steps);
  if (vals.some((s) => s.status === "error")) return "error";
  if (vals.every((s) => s.status === "completed")) return "completed";
  if (vals.some((s) => s.status === "processing")) return "processing";
  return "pending";
}

export function stepsCompleted(inv: ProcessingInvoice): number {
  return Object.values(inv.steps).filter((s) => s.status === "completed").length;
}

export function formatElapsed(secs: number | null): string {
  if (secs === null) return "—";
  if (secs < 60) return `${secs.toFixed(1)}s`;
  return `${(secs / 60).toFixed(1)}m`;
}

export function formatTimestamp(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}