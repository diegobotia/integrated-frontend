import type { BadgeProps } from "@/components/ui/badge";
import type { LookupStatus } from "@/features/billing/admission/types/domain";

export type LookupBadge = { text: string; variant: BadgeProps["variant"] } | null;

export function getLookupBadge(status: LookupStatus): LookupBadge {
  const statusMap: Record<LookupStatus, LookupBadge> = {
    idle: null,
    loading: { text: "Buscando paciente...", variant: "outline" },
    found: { text: "Paciente encontrado", variant: "default" },
    "not-found": { text: "Paciente nuevo", variant: "default" },
    error: { text: "Error", variant: "destructive" },
  };

  return statusMap[status];
}