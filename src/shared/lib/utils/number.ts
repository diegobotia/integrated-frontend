// Centralized COP currency formatter utility
// Usage: import { formatCOP } from "@/lib/utils/number";

export function formatCOP(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatValue(value: string | File | null | undefined): string {
  if (!value) {
    return "No registrado";
  }

  if (value instanceof File) {
    return value.name;
  }

  return value;
}