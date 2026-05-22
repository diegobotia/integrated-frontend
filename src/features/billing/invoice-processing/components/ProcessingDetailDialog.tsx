"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ProcessingDetailDialogProps, DialogTab } from "@/features/billing/invoice-processing/types/invoice.types";
import { formatCOP, formatDate, cn } from "@/shared/lib/utils";
import { STEP_CONFIG, STATUS_CONFIG, STATUS_ICON, STATUS_COLOR, STATUS_BORDER_L, OVERALL_BADGE_CLS, OVERALL_CIRCLE } from "@/features/billing/invoice-processing/utils/constants";
import { overallStatus, formatElapsed, formatTimestamp } from "@/features/billing/invoice-processing/utils";
import {
  Badge, ScrollArea, Button, Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui";
import {
  CheckCircle2,
  Check,
  Clock,
  Copy,
  AlertCircle,
  User,
  Building2,
  DollarSign,
  RefreshCw,
  CalendarDays,
  Fingerprint,
  Stethoscope,
  Zap,
  Download,
  Ban,
  Loader2,
} from "lucide-react";

export function ProcessingDetailDialog({
  invoice,
  open,
  onOpenChange,
  showHistoryActions,
  onDownloadPdf,
  onCancelDian,
  downloadingInvoiceId,
  cancellingInvoiceId,
}: ProcessingDetailDialogProps) {
  const [tab, setTab] = useState<DialogTab>("detalle");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!invoice) return null;

  const isDownloading = downloadingInvoiceId === invoice.id;
  const isCancelling = cancellingInvoiceId === invoice.id;

  const overall = overallStatus(invoice);
  const cfg = STATUS_CONFIG[overall] ?? STATUS_CONFIG.pending;
  const totalElapsed = Object.values(invoice.steps).reduce(
    (s, d) => s + (d.elapsed ?? 0),
    0
  );
  const hasSteps = Object.keys(invoice.steps).length > 0;

  const handleRetry = () => {
    toast.info(`Reintentando procesamiento de ${invoice.id}…`, {
      description: "El flujo se reiniciará en los pasos fallidos.",
    });
    onOpenChange(false);
  };

  const handleCopy = async (value: string, key: string) => {
    if (!value || value === "—") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1400);
    } catch {
      // Ignore clipboard failures silently.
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

  const OvIcon = STATUS_ICON[overall] ?? Clock;

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setTab("detalle"); }}>
      <DialogContent
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="max-w-md w-full h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] min-h-0 flex flex-col overflow-hidden p-0 gap-0 pt-4"
      >
        {/* ══ HEADER ══ */}
        <DialogHeader className="shrink-0 px-5 pt-5 pb-0">
          <div className="flex items-start justify-between gap-3 pr-2">
            <div className="flex flex-col gap-1 min-w-0">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Invoice Processing
              </p>
              <DialogTitle className="text-sm font-mono font-semibold truncate text-foreground">
                {invoice.id}
              </DialogTitle>
            </div>
            <Badge
              variant="outline"
              className={cn(
                "shrink-0 gap-1.5 text-[0.625rem] font-semibold px-2.5 py-1 rounded-full",
                OVERALL_BADGE_CLS[overall]
              )}
            >
              <OvIcon className={cn("h-3 w-3", overall === "processing" && "animate-spin")} />
              {cfg.label}
            </Badge>
          </div>

          {/* ── tabs ── */}
          <div className="mt-4 flex border-b border-border">
            <button
              onClick={() => setTab("detalle")}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-colors",
                tab === "detalle"
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Stethoscope className="h-3 w-3" /> Detalle
            </button>
            {hasSteps && (
              <button
                onClick={() => setTab("flujo")}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-colors",
                  tab === "flujo"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Zap className="h-3 w-3" /> Flujo
              </button>
            )}
          </div>
        </DialogHeader>

        {/* ══ TAB: DETALLE ══ */}
        {tab === "detalle" && (
          <ScrollArea className="flex-1 min-h-0">
            <div className="px-5 py-5 flex flex-col gap-5">

              {/* ── Paciente ── */}
              <section>
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-2 flex items-center gap-1.5">
                  <User className="h-3 w-3" /> Paciente
                </p>
                <div className="rounded-lg border border-border overflow-hidden bg-card divide-y divide-border/50">
                  <div className="group flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Nombre</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      {renderCopyButton(invoice.patientName, "patientName", "Copiar nombre del paciente")}
                      <span className="text-sm font-semibold text-right">{invoice.patientName}</span>
                    </div>
                  </div>
                  <div className="group flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Documento</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      {renderCopyButton(invoice.patientId, "patientId", "Copiar documento")}
                      <span className="text-sm font-mono font-medium">{invoice.patientId}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Entidad (ARL)</span>
                    <span className="text-sm font-medium flex items-center gap-1.5 text-right">
                      <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
                      {invoice.entidadName}
                    </span>
                  </div>
                </div>
              </section>

              {/* ── Atención ── */}
              <section>
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Stethoscope className="h-3 w-3" /> Atención
                </p>
                <div className="rounded-lg border border-border overflow-hidden bg-card divide-y divide-border/50">
                  <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Fecha</span>
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      <CalendarDays className="h-3 w-3 text-muted-foreground shrink-0" />
                      {formatDate(invoice.createdAt)}
                    </span>
                  </div>
                  <div className="group flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Cód. autorización</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      {renderCopyButton(invoice.attentionId, "attentionId", "Copiar código de autorización")}
                      <span className="text-sm font-mono font-medium">{invoice.attentionId}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                    <span className="text-sm text-muted-foreground shrink-0">Monto facturado</span>
                    <span className="text-sm font-bold text-primary flex items-center gap-1.5">
                      <DollarSign className="h-3 w-3 shrink-0" />{formatCOP(invoice.amount)}
                    </span>
                  </div>
                </div>
              </section>

              {/* ── Validación electrónica ── */}
              <section>
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Fingerprint className="h-3 w-3" /> Validación electrónica
                </p>
                <div className="rounded-lg border border-border divide-y divide-border/50 overflow-hidden">
                  {[
                    { key: "CUFE", code: invoice.steps.dian.status === "completed" ? `CUFE-${invoice.id}` : "—", ok: invoice.steps.dian.status === "completed" },
                    { key: "CUV", code: invoice.steps.minsalud.status === "completed" ? `CUV-${invoice.id}` : "—", ok: invoice.steps.minsalud.status === "completed" },
                  ].map(({ key, code, ok }) => (
                    <div key={key} className="group flex items-center gap-3 px-3 py-2.5 bg-card">
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.625rem] text-muted-foreground mb-0.5">{key}</p>
                        <div className="flex justify-start items-center gap-2">
                          <p className="text-sm font-mono truncate text-foreground/80">{code}</p>
                          {ok && (
                            renderCopyButton(code, key.toLowerCase(), `Copiar ${key}`)
                          )}
                        </div>
                      </div>
                      {ok ? (
                        <Badge variant="outline" className="gap-1 text-[0.625rem] shrink-0 bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                          <CheckCircle2 className="h-2.5 w-2.5" /> OK
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 text-[0.625rem] shrink-0 text-muted-foreground">
                          <Clock className="h-2.5 w-2.5" /> Pendiente
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </ScrollArea>
        )}

        {/* ══ TAB: FLUJO ══ */}
        {tab === "flujo" && (
          <ScrollArea className="flex-1 min-h-0">
            <div className="px-5 py-5 flex flex-col gap-4">

              {/* error banner */}
              {overall === "error" && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p className="text-xs font-medium">Falló en uno o más pasos</p>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 gap-1.5 px-3 text-xs shrink-0"
                    onClick={handleRetry}
                  >
                    <RefreshCw className="h-3 w-3" />
                    Reintentar
                  </Button>
                </div>
              )}

              {/* timeline */}
              <div className="relative flex flex-col">
                <div className="absolute left-[15px] top-5 bottom-5 w-px bg-border/60" />

                {STEP_CONFIG.map((step) => {
                  const detail = invoice.steps[step.key];
                  const scfg = STATUS_CONFIG[detail.status] ?? STATUS_CONFIG.pending;
                  const StepIcon = STATUS_ICON[detail.status] ?? Clock;
                  const Icon = step.icon;

                  return (
                    <div key={step.key} className="relative flex gap-3 pb-3 last:pb-0">
                      <div
                        className={cn(
                          "relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 bg-background shrink-0 mt-0.5",
                          OVERALL_CIRCLE[detail.status] ?? "border-border"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-3.5 w-3.5",
                            STATUS_COLOR[detail.status] ?? "text-muted-foreground"
                          )}
                        />
                      </div>

                      <div
                        className={cn(
                          "flex-1 rounded-lg border border-l-[3px] bg-card overflow-hidden",
                          STATUS_BORDER_L[detail.status] ?? "border-l-border"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/40 bg-muted/20">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold">{step.label}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <StepIcon
                              className={cn(
                                "h-3 w-3",
                                STATUS_COLOR[detail.status] ?? "text-muted-foreground",
                                detail.status === "processing" && "animate-spin"
                              )}
                            />
                            <span className={cn("text-[0.625rem] font-semibold", scfg.textClass)}>
                              {scfg.label}
                            </span>
                          </div>
                        </div>

                        <div className="px-3 py-2.5 flex flex-col gap-2">
                          <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>

                          <div className="flex flex-col gap-1.5">
                            {[
                              { k: "Inicio", v: formatTimestamp(detail.startedAt) },
                              { k: "Fin", v: formatTimestamp(detail.finishedAt) },
                              { k: "Duración", v: formatElapsed(detail.elapsed) },
                            ].map(({ k, v }) => (
                              <div key={k} className="flex items-center gap-2 rounded bg-muted/40 px-2 py-1.5">
                                <span className="text-[0.625rem] w-14 font-semibold uppercase tracking-wide text-muted-foreground/60">{k}</span>
                                <span className="text-xs font-mono mt-0.5">{v}</span>
                              </div>
                            ))}
                          </div>

                          {detail.errorMsg && (
                            <div className="flex items-start gap-1.5 rounded border border-destructive/20 bg-destructive/5 px-2.5 py-2 text-sm text-destructive">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                              <span>{detail.errorMsg}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* completed summary */}
              {overall === "completed" && (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs font-semibold">Flujo completado</span>
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums">
                    {formatElapsed(totalElapsed)}
                  </span>
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        {showHistoryActions && (onDownloadPdf || onCancelDian) && (
          <div className="shrink-0 border-t border-border/40 px-5 py-4 bg-background flex gap-2">
            {onDownloadPdf && (
              <TooltipProvider delayDuration={180}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 text-xs h-9"
                      onClick={() => onDownloadPdf(invoice)}
                      disabled={isDownloading}
                    >
                      {isDownloading
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Download className="h-3.5 w-3.5" />}
                      Descargar factura
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Descargar factura</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {onCancelDian && (
              <TooltipProvider delayDuration={180}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 gap-2 text-xs h-9 border border-destructive/20 hover:bg-destructive/10 hover:text-destructive text-destructive/80"
                      onClick={() => onCancelDian(invoice)}
                      disabled={isCancelling}
                    >
                      {isCancelling
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Ban className="h-3.5 w-3.5" />}
                      Cancelar ante DIAN
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Solicitar anulación ante la DIAN</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
