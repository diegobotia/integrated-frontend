import React from "react";
import { DrawerRow } from "@/components/shared/drawer/SharedDrawer";
import { User, Stethoscope } from "lucide-react";

export interface DetailRow {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  copyValue?: string;
  valueClassName?: string;
}

export interface PatientAttentionDetailProps {
  patientRows: DetailRow[];
  attentionRows: DetailRow[];
}

/**
 * Shared two-column section (Paciente | Atención) used across
 * invoice-processing, radication and medical-accounts detail views.
 * Each feature builds its own `patientRows` / `attentionRows` arrays
 * and passes them in — no prop-drilling of domain types needed.
 */
export function PatientAttentionDetail({ patientRows, attentionRows }: PatientAttentionDetailProps) {
  return (
    <section className="relative flex flex-col md:flex-row gap-8 bg-background/90 rounded-2xl p-0 md:p-0 border border-border/40">
      {/* Paciente */}
      <div className="flex-1 min-w-0 flex flex-col gap-0">
        <div className="px-6 pt-6 pb-2">
          <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-primary/90 tracking-tight">
            <User className="h-5 w-5 opacity-80" />
            Paciente
          </span>
        </div>
        <div className="flex flex-col gap-0 bg-transparent px-6 pb-6">
          {patientRows.map((row) => (
            <div key={row.label} className={"py-2 border-b last:border-none border-border/20 transition-colors"}>
              <DrawerRow {...row} />
            </div>
          ))}
        </div>
      </div>
      {/* Divider */}
      <div className="hidden md:block w-0.5 bg-gradient-to-b from-transparent via-border/20 to-transparent my-8 rounded-full" />
      {/* Atención */}
      <div className="flex-1 min-w-0 flex flex-col gap-0">
        <div className="px-6 pt-6 pb-2">
          <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-secondary-foreground/90 tracking-tight">
            <Stethoscope className="h-5 w-5 opacity-80" />
            Atención
          </span>
        </div>
        <div className="flex flex-col gap-0 bg-transparent px-6 pb-6">
          {attentionRows.map((row) => (
            <div key={row.label} className={"py-2 border-b last:border-none border-border/20 transition-colors"}>
              <DrawerRow {...row} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
