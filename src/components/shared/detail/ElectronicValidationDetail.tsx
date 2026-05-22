import { Badge } from "@/components/ui/badge";
import { DrawerRow } from "@/components/shared/drawer/SharedDrawer";
import { CheckCircle2, Fingerprint } from "lucide-react";

export interface ElectronicValidationDetailProps {
  cufe?: string;
  cuv?: string;
}

/**
 * Shared CUFE/CUV validation block used by invoice detail views.
 */
export function ElectronicValidationDetail({ cufe, cuv }: ElectronicValidationDetailProps) {
  return (
    <section className="rounded-2xl border border-border/40 bg-background/90">
      <div className="px-6 pt-6 pb-2">
        <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
          <Fingerprint className="h-5 w-5 opacity-80" />
          Validación electrónica
        </span>
      </div>
      <div className="flex flex-col gap-0 px-6 pb-6">
        {([
          { key: "CUFE", code: cufe },
          { key: "CUV", code: cuv },
        ] as const).map(({ key, code }) => (
          <div key={key} className="py-2 border-b last:border-none border-border/20 transition-colors">
            <DrawerRow
              label={key}
              mono
              copyValue={code || undefined}
              value={
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs text-foreground/80 truncate">{code || "—"}</span>
                  {code ? (
                    <Badge variant="outline" className="gap-1 shrink-0 text-[0.5625rem] h-4 px-1.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                      <CheckCircle2 className="h-2.5 w-2.5" /> OK
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 shrink-0 text-[0.5625rem] h-4 px-1.5 text-muted-foreground">
                      Pendiente
                    </Badge>
                  )}
                </div>
              }
            />
          </div>
        ))}
      </div>
    </section>
  );
}
