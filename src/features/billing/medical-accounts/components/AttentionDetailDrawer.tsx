"use client";

import { useState } from "react";
import { Button, Card, ScrollArea, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui";
import { formatCOP, formatDate } from "@/shared/lib/utils";
import { AttentionDetailDrawerProps } from "@/features/billing/medical-accounts/types/attentions.types";
import { Building2, CalendarDays, Check, Copy, User, X, Coins, FileText, CreditCard, Landmark, Hash } from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { admissionService } from "@/shared/services/admissionService";
import { billingService } from "@/features/billing/medical-accounts/service/billing.service";
import { FilePreviewDialog } from "@/components/shared/FilePreviewDialog";


const MEDIO_PAGO_LABEL: Record<number, string> = {
  10: "Efectivo",
  45: "Transferencia",
};

export function AttentionDetailDrawer({ attention, onClose }: AttentionDetailDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isAuthPreviewOpen, setIsAuthPreviewOpen] = useState(false);
  const [isFirmaPreviewOpen, setIsFirmaPreviewOpen] = useState(false);
  const [isConsentPreviewOpen, setIsConsentPreviewOpen] = useState(false);

  const { data: bancos = [] } = useQuery({
    queryKey: ["bancos"],
    queryFn: () => admissionService.getBancos(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const bancoLabel = bancos.find((b: any) => String(b.id) === String(attention?.idBanco))?.nombre ?? attention?.idBanco;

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
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Cuenta Médica
              </p>
            </div>
            <span className="text-sm font-medium flex items-center gap-1.5 mt-0.5">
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

      <Tabs defaultValue="general" className="flex-1 flex flex-col min-h-0 mt-3">
        <div className="px-5">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="general" className="text-xs">Gestión General</TabsTrigger>
            <TabsTrigger value="servicios" className="text-xs">Servicios y RIPS</TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1 min-h-0 mt-2">
          <TabsContent value="general" className="px-5 pb-5 m-0 flex flex-col gap-6">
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

            {/* ── Sección de Autorización ── */}
            {(attention.numAutorizacion || attention.autorizacionArchivoId) && (
              <>
                <div className="h-px bg-border/60" />
                <section className="flex flex-col gap-3">
                  <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> Información de Autorización
                  </p>
                  <div className="flex flex-col gap-3">
                    {attention.numAutorizacion && (
                      <div className="group flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          <Hash className="h-3 w-3 opacity-60" /> Nº Autorización
                        </span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {renderCopyButton(attention.numAutorizacion, "numAutorizacion", "Copiar número de autorización")}
                          <span className="text-sm font-mono font-medium text-right truncate max-w-[200px]">
                            {attention.numAutorizacion}
                          </span>
                        </div>
                      </div>
                    )}
                    {attention.autorizacionArchivoId && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0">Documento Autorización</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs flex items-center gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                          onClick={() => setIsAuthPreviewOpen(true)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Vista Previa
                        </Button>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* ── Sección de Firma / Consentimiento ── */}
            {(attention.firmaAsistenciaArchivoId || attention.consentimientoArchivoId) && (
              <>
                <div className="h-px bg-border/60" />
                <section className="flex flex-col gap-3">
                  <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> Firma y Consentimiento
                  </p>
                  <div className="flex flex-col gap-3">
                    {attention.firmaAsistenciaArchivoId && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0">Firma del Paciente</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs flex items-center gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                          onClick={() => setIsFirmaPreviewOpen(true)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Vista Previa
                        </Button>
                      </div>
                    )}
                    {attention.consentimientoArchivoId && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0">Consentimiento Informado</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs flex items-center gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                          onClick={() => setIsConsentPreviewOpen(true)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Vista Previa
                        </Button>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* ── Sección de Copago / Recaudo ── */}
            {((attention.codMedioPago !== undefined && attention.codMedioPago !== null) ||
              attention.idBanco ||
              attention.referencia ||
              attention.urlComprobante ||
              attention.tipoRecaudoDescripcion ||
              (attention.valorRecaudo !== undefined && attention.valorRecaudo !== null)) && (
              <>
                <div className="h-px bg-border/60" />
                <section className="flex flex-col gap-3">
                  <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
                    <Coins className="h-3 w-3" /> {attention.entidadName?.toLowerCase() === "particular" ? "Información de Pago" : "Información de Recaudo (Copago)"}
                  </p>
                  <div className="flex flex-col gap-3">
                    {attention.codMedioPago !== undefined && attention.codMedioPago !== null && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          <CreditCard className="h-3 w-3 opacity-60" /> Medio de Pago
                        </span>
                        <span className="text-sm font-medium">
                          {MEDIO_PAGO_LABEL[Number(attention.codMedioPago)] ?? `Código ${attention.codMedioPago}`}
                        </span>
                      </div>
                    )}
                    {attention.idBanco && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          <Landmark className="h-3 w-3 opacity-60" /> Banco
                        </span>
                        <span className="text-sm font-medium text-right truncate max-w-[200px]" title={bancoLabel || ""}>
                          {bancoLabel}
                        </span>
                      </div>
                    )}
                    {attention.referencia && (
                      <div className="group flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          <Hash className="h-3 w-3 opacity-60" /> Referencia
                        </span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {renderCopyButton(attention.referencia, "referencia", "Copiar referencia")}
                          <span className="text-sm font-mono font-medium text-right truncate max-w-[200px]">
                            {attention.referencia}
                          </span>
                        </div>
                      </div>
                    )}
                    {attention.tipoRecaudoDescripcion && attention.entidadName?.toLowerCase() !== "particular" && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          Tipo de Recaudo
                        </span>
                        <span className="text-sm font-medium text-right truncate max-w-[200px]">
                          {attention.tipoRecaudoDescripcion}
                        </span>
                      </div>
                    )}
                    {attention.valorRecaudo !== undefined && attention.valorRecaudo !== null && attention.entidadName?.toLowerCase() !== "particular" && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0 flex items-center gap-1">
                          Valor Recaudado
                        </span>
                        <span className="text-sm font-semibold text-primary">
                          {formatCOP(attention.valorRecaudo)}
                        </span>
                      </div>
                    )}
                    {attention.urlComprobante && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-muted-foreground shrink-0">Comprobante</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs flex items-center gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                          onClick={() => setIsPreviewOpen(true)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Vista Previa
                        </Button>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}
            {/* ── Sección de Reportes y Documentos (Hoja de Asistencia) ── */}
            {attention.entidadName?.toLowerCase() !== "particular" && (
              <>
                <div className="h-px bg-border/60" />
                <section className="flex flex-col gap-3">
                  <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> Documentos de Soporte
                  </p>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-muted-foreground shrink-0">Hoja de Asistencia</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs flex items-center gap-1.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                        onClick={async () => {
                          try {
                            await billingService.downloadAttendanceSheetPdf(attention.id, attention.patientName);
                          } catch (err) {
                            console.error("Error downloading attendance sheet:", err);
                          }
                        }}
                      >
                        <FileText className="h-3.5 w-3.5" /> Descargar PDF
                      </Button>
                    </div>
                  </div>
                </section>
              </>
            )}
          </TabsContent>

          <TabsContent value="servicios" className="px-5 pb-5 m-0 flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3 w-3" /> Servicios Asociados
              </p>
              {services.length === 0 ? (
                <p className="text-xs text-muted-foreground">Sin servicios registrados.</p>
              ) : (
                services.map((service: any, idx: number) => (
                  <div key={`${service.code}-${idx}`} className="flex flex-col gap-3 rounded-lg border border-border/40 p-3 bg-slate-50/30">
                    <p className="text-[0.6.rem] font-bold uppercase tracking-wider text-muted-foreground/80">
                      Servicio {idx + 1}
                    </p>

                    {/* Información Interna */}
                    <div className="flex flex-col gap-1.5 pb-2 border-b border-border/30">
                      <p className="text-[0.55rem] font-semibold uppercase tracking-wider text-primary/70">
                        Información Interna (IPS)
                      </p>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Código Interno</span>
                        <span className="text-xs font-mono font-medium text-right">{service.code}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Concepto/Descripción</span>
                        <span className="text-xs font-medium text-right">
                          {service.description || service.descripcion || "Sin descripción"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Cantidad</span>
                        <span className="text-xs font-medium text-right">{service.quantity}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Tarifa Unitario</span>
                        <span className="text-xs font-medium text-right">{formatCOP(service.unitPrice)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Subtotal</span>
                        <span className="text-xs font-semibold text-right">{formatCOP(service.unitPrice * service.quantity)}</span>
                      </div>
                    </div>

                    {/* Información Normativa (RIPS) */}
                    <div className="flex flex-col gap-1.5 pt-1">
                      <p className="text-[0.55rem] font-semibold uppercase tracking-wider text-amber-700/80">
                        Información Normativa (RIPS / Ministerio)
                      </p>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Código CUPS</span>
                        <span className="text-xs font-mono font-bold text-amber-800 text-right">
                          {service.cupsCode || "No definido"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground shrink-0">Descripción CUPS</span>
                        <span className="text-xs font-medium text-amber-800/90 text-right">
                          {service.cupsDescription || "No definido"}
                        </span>
                      </div>
                    </div>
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
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <FilePreviewDialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        archivoId={attention.urlComprobante}
        title="Vista Previa del Comprobante"
      />

      <FilePreviewDialog
        open={isAuthPreviewOpen}
        onOpenChange={setIsAuthPreviewOpen}
        archivoId={attention.autorizacionArchivoId}
        title="Vista Previa de la Autorización"
      />

      <FilePreviewDialog
        open={isFirmaPreviewOpen}
        onOpenChange={setIsFirmaPreviewOpen}
        archivoId={attention.firmaAsistenciaArchivoId}
        title="Vista Previa de la Firma del Paciente"
      />

      <FilePreviewDialog
        open={isConsentPreviewOpen}
        onOpenChange={setIsConsentPreviewOpen}
        archivoId={attention.consentimientoArchivoId}
        title="Vista Previa del Consentimiento Informado"
      />
    </Card>
  );
}
