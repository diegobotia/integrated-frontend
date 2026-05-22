"use client";

import { AttentionDetailContentProps } from "@/features/billing/medical-accounts/types/attentions.types";
import { Hash } from "lucide-react";
import { ScrollArea } from "@/components/ui";
import { formatCOP, formatDate } from "@/shared/lib/utils";
import { PatientAttentionDetail } from "@/components/shared/detail/PatientAttentionDetail";

const DOC_TYPES: Record<string, string> = {
  CC: "Cédula de ciudadanía",
  TI: "Tarjeta de identidad",
  CE: "Cédula de extranjería",
  PA: "Pasaporte",
  RC: "Registro civil",
  NIT: "NIT",
  PE: "Permiso especial de permanencia",
};

export function AttentionDetailContent({ attention }: AttentionDetailContentProps) {
  const docPrefix = attention.patientId.split("-")[0];
  const docType = DOC_TYPES[docPrefix] ?? docPrefix;
  const docNum = attention.patientId.replace(/^[A-Z]+-/, "");

  const total = attention.services.reduce(
    (sum: number, s: any) => sum + s.unitPrice * s.quantity,
    0
  );

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="px-7 py-6 flex flex-col gap-7">

        {/* ── Paciente + Atención side by side ── */}
        <PatientAttentionDetail
          patientRows={[
            { label: "Nombre completo", value: attention.patientName, copyValue: attention.patientName },
            { label: "Tipo documento", value: docType },
            { label: "Número documento", value: docNum, mono: true, copyValue: docNum },
          ]}
          attentionRows={[
            { label: "Fecha", value: formatDate(attention.date), copyValue: attention.date },
            { label: "Médico tratante", value: attention.doctorName, copyValue: attention.doctorName },
            { label: "Entidad", value: attention.entidadName, copyValue: attention.entidadName },
          ]}
        />



        {/* ── Servicios ── */}
        <section className="rounded-2xl border border-border/40 bg-background/95 overflow-hidden">
          <div className="px-6 pt-6 pb-2">
            <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
              <Hash className="h-5 w-5 opacity-80" />
              Servicios
            </span>
          </div>
          <div className="flex flex-col px-6 pb-6">
            <div className="flex justify-center gap-0 bg-muted/20 items-center border-y border-border/20 rounded-md overflow-hidden">
              <div className="w-full py-2 px-3 text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground">Código</div>
              <div className="w-full py-2 px-3 text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground">Descripción</div>
              <div className="w-full py-2 px-3 text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground text-center">Cant.</div>
              <div className="w-full py-2 px-3 text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground text-right">Valor</div>
            </div>
            {attention.services.map((s: any, i: number) => (
              <div key={`${s.code}-${i}`} className="flex gap-0 border-b last:border-none border-border/20">
                <div className="w-full py-2 px-3 text-sm font-mono text-foreground/70">{s.code}</div>
                <div className="w-full py-2 px-3 text-sm text-foreground">{s.description}</div>
                <div className="w-full py-2 px-3 text-sm text-center tabular-nums">{s.quantity}</div>
                <div className="w-full py-2 px-3 text-sm text-right tabular-nums">{formatCOP(s.unitPrice * s.quantity)}</div>
              </div>
            ))}
            <div className="flex items-center justify-between px-4 py-3 bg-background/90 border-t border-border/20">
              <span className="text-base font-mono font-semibold text-muted-foreground uppercase tracking-wider">Total</span>
              <span className="text-lg font-bold text-primary tabular-nums">{formatCOP(total)}</span>
            </div>
          </div>
        </section>
      </div>
    </ScrollArea>
  );
}

