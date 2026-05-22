import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

/**
 * Formats an ISO 8601 date string.
 * - Date-only  ("2026-01-18")          → "18 de ene de 2026"
 * - With time  ("2026-01-18T15:32:00") → "18 de ene de 2026 15:32"
 */
export function formatDate(dateString: string): string {
  try {
    const hasTime = dateString.includes("T");
    const pattern = hasTime ? "d 'de' MMM 'de' yyyy HH:mm" : "d 'de' MMM 'de' yyyy";
    return format(parseISO(dateString), pattern, { locale: es });
  } catch {
    return dateString;
  }
}

/**
 * Alias for formatDate for legacy compatibility (Spanish naming)
 */
export const formatFecha = formatDate;
