import { cn } from "@/shared/lib/utils";
import { Loader2, RotateCcw, Timer } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import type { StepCardProps } from "@/features/billing/invoice-processing/types/invoice.types";
import { formatElapsed, formatTimestamp, STATUS_CONFIG } from "@/features/billing/invoice-processing/utils";

export function StepCard({ step, detail, onRetry, style, onMouseEnter, onMouseLeave }: StepCardProps) {
  const cfg = STATUS_CONFIG[detail.status];
  const StepIcon = step.icon;

  return (
    <div
      className={cn(
        "absolute z-50 flex flex-col gap-2.5",
        "rounded-xl border shadow-xl p-4 bg-card",
        "transition-[left] duration-700 ease-out",
        cfg.borderClass,
      )}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full border-2 shrink-0 bg-background",
            cfg.ringClass, cfg.textClass,
          )}>
            {detail.status === "processing"
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : <StepIcon className="h-4 w-4" />}
          </div>
          <div>
            <p className="text-xs font-semibold leading-tight">{step.label}</p>
            <p className="text-[0.625rem] text-muted-foreground leading-tight mt-0.5">{step.description}</p>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-[0.5625rem] shrink-0 h-5 px-2", cfg.badgeClass)}>
          {cfg.label}
        </Badge>
      </div>

      <div className="h-px bg-border/50" />

      {/* Metrics 2×2 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.625rem]">
        <div>
          <p className="text-muted-foreground flex items-center gap-1 mb-0.5 font-medium uppercase tracking-wide text-[0.5625rem]">
            <Timer className="h-2.5 w-2.5" /> Duración
          </p>
          <p className={cn("font-mono font-semibold text-xs", cfg.textClass)}>
            {detail.status === "processing"
              ? <span className="flex items-center gap-1 text-[0.625rem]"><Loader2 className="h-2.5 w-2.5 animate-spin" />En curso…</span>
              : formatElapsed(detail.elapsed)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground mb-0.5 font-medium uppercase tracking-wide text-[0.5625rem]">Resultado</p>
          <p className={cn("font-semibold text-xs",
            detail.status === "completed" ? "text-emerald-600"
              : detail.status === "error" ? "text-destructive"
              : "text-muted-foreground",
          )}>
            {detail.status === "completed" ? "✓ OK"
              : detail.status === "error" ? "✗ Error" : "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground mb-0.5 font-medium uppercase tracking-wide text-[0.5625rem]">Inicio</p>
          <p className="font-mono text-foreground text-xs">{formatTimestamp(detail.startedAt)}</p>
        </div>
        <div>
          <p className="text-muted-foreground mb-0.5 font-medium uppercase tracking-wide text-[0.5625rem]">Fin</p>
          <p className="font-mono text-foreground text-xs">{formatTimestamp(detail.finishedAt)}</p>
        </div>
      </div>

      {/* Error message */}
      {detail.status === "error" && detail.errorMsg && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2">
          <p className="text-[0.625rem] text-destructive font-medium leading-snug">{detail.errorMsg}</p>
        </div>
      )}

      {/* Retry */}
      {detail.status === "error" && (
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-[0.625rem] h-7 border-destructive/40 text-destructive hover:bg-destructive/10 w-full rounded-lg"
          onClick={onRetry}
        >
          <RotateCcw className="h-3 w-3" /> Reintentar paso
        </Button>
      )}
    </div>
  );
}
