import { Check, Clock, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { STEP_CONFIG, STATUS_CONFIG } from "@/features/billing/invoice-processing/utils/";
import { MiniPipelineProps } from "@/features/billing/invoice-processing/types/invoice.types";

export function MiniPipeline({ inv }: MiniPipelineProps) {
  return (
    <div className="flex items-center gap-1">
      {STEP_CONFIG.map((step, idx) => {
        const detail = inv.steps[step.key];
        const cfg = STATUS_CONFIG[detail.status];
        return (
          <div key={step.key} className="flex items-center gap-1">
            <div
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full border transition-all",
                cfg.ringClass,
                cfg.textClass,
                cfg.bgClass
              )}
              title={`${step.label}: ${cfg.label}`}
            >
              {detail.status === "processing" ? (
                <Loader2 className="h-2.5 w-2.5 animate-spin" />
              ) : detail.status === "completed" ? (
                <Check className="h-2.5 w-2.5" />
              ) : detail.status === "error" ? (
                <AlertCircle className="h-2.5 w-2.5" />
              ) : (
                <Clock className="h-2.5 w-2.5" />
              )}
            </div>
            {idx < STEP_CONFIG.length - 1 && (
              <div
                className={cn(
                  "h-px w-4 transition-colors",
                  detail.status === "completed"
                    ? "bg-emerald-500"
                    : detail.status === "error"
                    ? "bg-destructive"
                    : detail.status === "processing"
                    ? "bg-primary"
                    : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
