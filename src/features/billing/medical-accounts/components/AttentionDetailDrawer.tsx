"use client";

import { useState } from "react";
import { Button, Card, ScrollArea, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui";
import { formatCOP, formatDate } from "@/shared/lib/utils";
import { AttentionDetailDrawerProps } from "@/features/billing/medical-accounts/types/attentions.types";
import { Building2, CalendarDays, Check, Copy, User, X } from "lucide-react";

export function AttentionDetailDrawer({ attention, onClose }: AttentionDetailDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!attention) return null;

  const services = attention.services ?? [];
  const totalServices = services.reduce(
    (sum: number, service: any) => sum + service.unitPrice * service.quantity,
    0,
  );

  const handleCopy = async (value: string, key: string) => {
    if (!value || value === "Pendiente") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1400);
    } catch {
      // Ignore clipboard failures silently to avoid interrupting modal flow.
    }
  };

  const copyButtonClass = "shrink-0 bg-zinc-50 opacity-0 group-hover:opacity-100 border border-zinc-200/70 p-[5px] hover:bg-primary/10 hover:border-primary hover:scale-110 text-muted-foreground/50 hover:text-primary transition-all duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded";

  const renderCopyButton = (value: string, key: string, label: string) => (
    <div className="ml-1 z-50">
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => handleCopy(value, key)}
              className={copyButtonClass}
              aria-label={label}
            >
              {copiedKey === key
                ? <Check className="h-3 w-3 text-green-500 font-bold" />
                : <Copy className="h-3 w-3" />}
            </button>
          </TooltipTrigger>
          <TooltipContent>{copiedKey === key ? "¡Copiado!" : "Copiar"}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );

  return (
    <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-border/40">
      <div className="shrink-0 px-5 pt-5 pb-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Atención Medica
            </p>
            <span className="text-sm font-medium flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3 text-muted-foreground shrink-0" />
              {formatDate(attention.date)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
              aria-label="Cerrar detalle"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1 min-h-0">
        <div className="px-5 py-5 flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
              <User className="h-3 w-3" /> Paciente
            </p>
            <div className="flex flex-col gap-3">
              <div className="group flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground shrink-0">Nombre</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  {renderCopyButton(attention.patientName, "patientName", "Copiar nombre del paciente")}
                  <span className="text-sm font-semibold text-right">{attention.patientName}</span>
                </div>
              </div>
              <div className="group flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground shrink-0">Documento</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  {renderCopyButton(attention.patientId, "patientId", "Copiar documento")}
                  <span className="text-sm font-mono font-medium">{attention.patientId}</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground shrink-0">Entidad</span>
                <span className="text-sm font-medium flex items-center gap-1.5 text-right">
                  <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
                  {attention.entidadName}
                </span>
              </div>
            </div>
          </section>

          <div className="h-px bg-border/60" />

          <section className="flex flex-col gap-3">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
              Servicio
            </p>
            {services.length === 0 ? (
              <p className="text-xs text-muted-foreground">Sin servicios registrados.</p>
            ) : (
              services.map((service: any, idx: number) => (
                <div key={`${service.code}-${idx}`} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground shrink-0">Codigo</span>
                    <span className="text-sm font-mono font-medium text-right">{service.code}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground shrink-0">Descripcion</span>
                    <span className="text-sm font-medium text-right">{service.description}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground shrink-0">Cantidad</span>
                    <span className="text-sm font-medium text-right">{service.quantity}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground shrink-0">Valor</span>
                    <span className="text-sm font-semibold text-right">{formatCOP(service.unitPrice)}</span>
                  </div>
                  {services.length > 1 && idx < services.length - 1 && (
                    <div className="h-px bg-border/40" />
                  )}
                </div>
              ))
            )}

            <div className="h-px bg-border/60" />
            {services.length > 0 && (
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-base text-muted-foreground shrink-0">Valor a facturar</span>
                <span className="text-base font-bold text-primary">{formatCOP(totalServices)}</span>
              </div>
            )}
          </section>

        </div>
      </ScrollArea>
    </Card>
  );
}
