import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface DrawerInfoBoxProps {
  id?: string;
  patientName?: string;
  amount?: React.ReactNode;
  extra?: React.ReactNode;
  className?: string;
}

export function DrawerInfoBox({ id, patientName, amount, extra, className = "" }: DrawerInfoBoxProps) {
  if (!id && !patientName && !amount && !extra) return null;
  return (
    <div className={cn("rounded-lg border border-border/20 bg-muted/5 divide-y divide-border/10", className)}>
      {id && (
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">Atención</span>
          <span className="text-xs font-mono font-semibold text-foreground">{id}</span>
        </div>
      )}
      {patientName && (
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">Paciente</span>
          <span className="text-xs font-medium text-foreground">{patientName}</span>
        </div>
      )}
      {amount && (
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">Monto</span>
          <span className="text-xs font-bold text-primary">{amount}</span>
        </div>
      )}
      {extra}
    </div>
  );
}
