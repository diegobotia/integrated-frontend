"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Badge,
  Button,
  Separator,
  ScrollArea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui";
import { Check, CheckCircle2, Copy, Download, FileText, Loader2, User } from "lucide-react";
import { formatCOP } from "@/shared/lib/utils";
import { FacturaDetailDialogProps } from "@/features/billing/radication/types/radication.types";

export function FacturaDetailDialog({
  factura,
  onClose,
  onDownload,
  downloadingFacturaId,
}: FacturaDetailDialogProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (value: string, key: string) => {
    if (!value || value === "Pendiente") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(
        () => setCopiedKey((current) => (current === key ? null : current)),
        1400,
      );
    } catch {
      // Ignore clipboard failures silently.
    }
  };

  const copyButtonClass =
    "shrink-0 bg-zinc-50 opacity-0 group-hover:opacity-100 border border-zinc-200/70 p-[5px] hover:bg-primary/10 hover:border-primary hover:scale-110 text-muted-foreground/50 hover:text-primary transition-all duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded";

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
              {copiedKey === key ? (
                <Check className="h-3 w-3 text-green-500 font-bold" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {copiedKey === key ? "¡Copiado!" : "Copiar"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );

  const isDownloading = !!factura && downloadingFacturaId === factura.id;

  return (
    <Dialog
      open={!!factura}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="max-w-md w-full h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] min-h-0 flex flex-col overflow-hidden p-0 gap-0 pt-4"
      >
        {factura && (
          <>
            <DialogHeader className="shrink-0 px-5 pt-5 pb-0">
              <DialogTitle className="flex items-center gap-2 text-sm mt-6">
                <FileText className="h-4 w-4 text-primary" />
                {factura.id}
                <Badge
                  variant="success"
                  className="ml-auto gap-1 text-[0.625rem] shrink-0"
                >
                  <CheckCircle2 className="h-3 w-3" /> Radicada
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <ScrollArea className="flex-1 min-h-0">
              <div className="flex flex-col gap-4 px-5 py-5">
                {/* Paciente */}
                <div>
                  <p className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                    <User className="h-3 w-3" /> Paciente
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="group col-span-2 rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Nombre completo
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold">
                          {factura.paciente}
                        </p>
                        {renderCopyButton(
                          factura.paciente,
                          "paciente",
                          "Copiar nombrev",
                        )}
                      </div>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Tipo documento
                      </p>
                      <p className="text-xs font-medium font-mono">
                        {factura.tipoDocumento}
                      </p>
                    </div>
                    <div className="group rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Número documento
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-medium font-mono">
                          {factura.documento}
                        </p>
                        {renderCopyButton(
                          factura.documento,
                          "documento",
                          "Copiar documento",
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Atención */}
                <div>
                  <p className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                    <FileText className="h-3 w-3" /> Atención
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Fecha atención
                      </p>
                      <p className="text-xs font-medium">
                        {factura.fechaAtencion}
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Entidad
                      </p>
                      <p className="text-xs font-medium truncate">
                        {factura.entidad}
                      </p>
                    </div>
                    <div className="group rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Cód. autorización
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-medium font-mono">
                          {factura.codigoAutorizacion}
                        </p>
                        {renderCopyButton(
                          factura.codigoAutorizacion,
                          "codigoAutorizacion",
                          "Copiar código de autorización",
                        )}
                      </div>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Cód. IPS
                      </p>
                      <p className="text-xs font-medium font-mono">
                        {factura.codigoIPS}
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        N.° CUPS
                      </p>
                      <p className="text-xs font-semibold">
                        {factura.numeroCups}
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-primary/5 border-primary/20 px-3 py-2">
                      <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                        Monto facturado
                      </p>
                      <p className="text-xs font-bold text-primary">
                        {formatCOP(factura.monto)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 rounded-md border border-border bg-muted/30 px-3 py-2">
                    <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                      Diagnóstico principal
                    </p>
                    <p className="text-xs font-medium">{factura.diagnostico}</p>
                  </div>
                </div>

                <Separator />

                {/* Validación electrónica */}
                <div>
                  <p className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3 w-3" /> Validación electrónica
                  </p>
                  <div className="flex flex-col gap-1.5">
                    <div className="group rounded-md border border-border bg-muted/30 px-3 py-2 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                          CUFE
                        </p>
                        <div className="flex gap-2 justify-start items-center">
                          <p className="text-xs font-mono truncate text-foreground/80">
                            {factura.cufe}
                          </p>
                          {renderCopyButton(
                            factura.cufe,
                            "cufe",
                            "Copiar CUFE",
                          )}
                        </div>
                      </div>
                      <Badge
                        variant="success"
                        className="gap-1 text-[0.625rem] shrink-0"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Validado
                      </Badge>
                    </div>
                    <div className="group rounded-md border border-border bg-muted/30 px-3 py-2 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.625rem] text-muted-foreground mb-0.5">
                          CUV
                        </p>
                        <div className="flex gap-2 justify-start items-center">
                          <p className="text-xs font-mono truncate text-foreground/80">
                            {factura.cuv}
                          </p>
                          {renderCopyButton(factura.cuv, "cuv", "Copiar CUV")}
                        </div>
                      </div>
                      <Badge
                        variant="success"
                        className="gap-1 text-[0.625rem] shrink-0"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Validado
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>

            <div className="shrink-0 border-t border-border/40 px-5 py-4 bg-background">
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 text-xs h-9"
                disabled={!onDownload || isDownloading}
                onClick={() => {
                  if (!factura) return;
                  onDownload?.(factura);
                }}
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Descargando...
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    Descargar PDF
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
