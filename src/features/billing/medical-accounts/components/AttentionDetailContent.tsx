import React, { useState } from "react";
import { AttentionDetailContentProps } from "@/features/billing/medical-accounts/types/attentions.types";
import { Hash, Coins, CreditCard, Landmark, MessageSquare, FileText } from "lucide-react";
import { ScrollArea, Badge, Button, Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui";
import { formatCOP, formatDate } from "@/shared/lib/utils";
import { PatientAttentionDetail } from "@/components/shared/detail/PatientAttentionDetail";

import { useQuery } from "@tanstack/react-query";
import { admissionService } from "@/shared/services/admissionService";
import { FilePreviewDialog } from "@/components/shared/FilePreviewDialog";

const DOC_TYPES: Record<string, string> = {
  CC: "Cédula de ciudadanía",
  TI: "Tarjeta de identidad",
  CE: "Cédula de extranjería",
  PA: "Pasaporte",
  RC: "Registro civil",
  NIT: "NIT",
  PE: "Permiso especial de permanencia",
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  abierta: { label: "Abierta", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cerrada: { label: "Cerrada", className: "bg-amber-50 text-amber-700 border-amber-200" },
  facturada: { label: "Facturada", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const MEDIO_PAGO_LABEL: Record<number, string> = {
  10: "Efectivo",
  45: "Transferencia",
};

export function AttentionDetailContent({ attention }: AttentionDetailContentProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isAuthPreviewOpen, setIsAuthPreviewOpen] = useState(false);

  const { data: bancos = [] } = useQuery({
    queryKey: ["bancos"],
    queryFn: () => admissionService.getBancos(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const bancoLabel = bancos.find((b: any) => String(b.id) === String(attention?.idBanco))?.nombre ?? attention?.idBanco;

  const docPrefix = attention.patientId?.split("-")[0];
  const docType = DOC_TYPES[docPrefix] ?? docPrefix;
  const docNum = attention.patientId?.replace(/^[A-Z]+-/, "");

  const total = attention.services.reduce(
    (sum: number, s: any) => sum + s.unitPrice * s.quantity,
    0
  );

  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="px-7 py-6 flex flex-col gap-7">

        {/* ── Encabezado de la cuenta médica con su Estado ── */}
        <div className="flex items-center justify-between border-b border-border/40 pb-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold text-foreground">Detalle de Cuenta Médica</h3>
            <span className="text-xs text-muted-foreground font-mono">ID: {attention.id}</span>
          </div>
          {attention.status && (
            <Badge className={`rounded-md text-xs font-semibold px-2.5 py-1 border ${STATUS_BADGE[attention.status]?.className ?? "bg-zinc-50 text-zinc-700 border-zinc-200"}`} variant="outline">
              {STATUS_BADGE[attention.status]?.label ?? attention.status}
            </Badge>
          )}
        </div>

        <Tabs defaultValue="general" className="flex flex-col gap-6 w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="general">Gestión General</TabsTrigger>
            <TabsTrigger value="servicios">Servicios y Normativa</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="flex flex-col gap-7 m-0">
            {/* ── Paciente + Atención side by side ── */}
            <PatientAttentionDetail
              patientRows={[
                { label: "Nombre completo", value: attention.patientName, copyValue: attention.patientName },
                { label: "Tipo documento", value: docType },
                { label: "Número documento", value: docNum, mono: true, copyValue: docNum },
              ]}
              attentionRows={[
                { label: "Fecha", value: formatDate(attention.date), copyValue: attention.date },
                { label: "Médico tratante", value: attention.doctorName || "No asignado", copyValue: attention.doctorName },
                { label: "Entidad", value: attention.entidadName, copyValue: attention.entidadName },
              ]}
            />

            {/* ── Sección de Autorización ── */}
            {(attention.numAutorizacion || attention.autorizacionArchivoId) && (
              <section className="rounded-2xl border border-border/40 bg-background/95 p-6 flex flex-col gap-4">
                <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
                  <FileText className="h-5 w-5 opacity-80" />
                  Información de Autorización
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {attention.numAutorizacion && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                        <Hash className="h-3.5 w-3.5 opacity-60" /> Nº Autorización
                      </span>
                      <span className="text-sm font-mono font-semibold">
                        {attention.numAutorizacion}
                      </span>
                    </div>
                  )}
                  {attention.autorizacionArchivoId && (
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-xs text-muted-foreground font-medium">Archivo Autorización</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs flex items-center gap-1.5 mt-0.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                        onClick={() => setIsAuthPreviewOpen(true)}
                      >
                        <FileText className="h-4 w-4" /> Vista Previa
                      </Button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ── Sección de Copago / Recaudo ── */}
            {((attention.codMedioPago !== undefined && attention.codMedioPago !== null) ||
              attention.idBanco ||
              attention.referencia ||
              attention.urlComprobante ||
              attention.tipoRecaudoDescripcion ||
              (attention.valorRecaudo !== undefined && attention.valorRecaudo !== null)) && (
              <section className="rounded-2xl border border-border/40 bg-background/95 p-6 flex flex-col gap-4">
                <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
                  <Coins className="h-5 w-5 opacity-80" />
                  {attention.entidadName?.toLowerCase() === "particular" ? "Información de Pago" : "Información de Recaudo (Copago)"}
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {attention.codMedioPago !== undefined && attention.codMedioPago !== null && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                        <CreditCard className="h-3.5 w-3.5 opacity-60" /> Medio de Pago
                      </span>
                      <span className="text-sm font-semibold">
                        {MEDIO_PAGO_LABEL[Number(attention.codMedioPago)] ?? `Código ${attention.codMedioPago}`}
                      </span>
                    </div>
                  )}
                  {attention.idBanco && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                        <Landmark className="h-3.5 w-3.5 opacity-60" /> Banco
                      </span>
                      <span className="text-sm font-semibold truncate" title={bancoLabel || ""}>
                        {bancoLabel}
                      </span>
                    </div>
                  )}
                  {attention.referencia && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                        <Hash className="h-3.5 w-3.5 opacity-60" /> Referencia de Pago
                      </span>
                      <span className="text-sm font-mono font-semibold">
                        {attention.referencia}
                      </span>
                    </div>
                  )}
                  {attention.tipoRecaudoDescripcion && attention.entidadName?.toLowerCase() !== "particular" && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium">
                        Tipo de Recaudo
                      </span>
                      <span className="text-sm font-semibold">
                        {attention.tipoRecaudoDescripcion}
                      </span>
                    </div>
                  )}
                  {attention.valorRecaudo !== undefined && attention.valorRecaudo !== null && attention.entidadName?.toLowerCase() !== "particular" && (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground font-medium">
                        Valor Recaudado
                      </span>
                      <span className="text-sm font-semibold text-primary">
                        {formatCOP(attention.valorRecaudo)}
                      </span>
                    </div>
                  )}
                  {attention.urlComprobante && (
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-xs text-muted-foreground font-medium">Archivo Comprobante</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs flex items-center gap-1.5 mt-0.5 hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                        onClick={() => setIsPreviewOpen(true)}
                      >
                        <FileText className="h-4 w-4" /> Vista Previa
                      </Button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ── Sección de Notas / Observaciones ── */}
            {attention.nota && (
              <section className="rounded-2xl border border-border/40 bg-background/95 p-6 flex flex-col gap-3">
                <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
                  <MessageSquare className="h-5 w-5 opacity-80" />
                  Notas y Observaciones
                </span>
                <div className="rounded-lg border border-amber-200/50 bg-amber-50/30 p-4 text-sm text-amber-900/90 leading-relaxed border-l-4 border-l-amber-500 font-medium">
                  {attention.nota}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="servicios" className="flex flex-col gap-7 m-0">
            {/* ── Servicios ── */}
            <section className="rounded-2xl border border-border/40 bg-background/95 overflow-hidden">
              <div className="px-6 pt-6 pb-2">
                <span className="flex items-center font-mono gap-2 text-[1.1rem] font-semibold text-muted-foreground tracking-tight">
                  <Hash className="h-5 w-5 opacity-80" />
                  Servicios Registrados
                </span>
              </div>
              <div className="flex flex-col px-6 pb-6 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/20 text-muted-foreground text-xs font-mono font-semibold uppercase tracking-wider bg-muted/10">
                      <th className="py-2.5 px-3">Código Interno</th>
                      <th className="py-2.5 px-3">Descripción Interna (IPS)</th>
                      <th className="py-2.5 px-3 text-center">Cant.</th>
                      <th className="py-2.5 px-3 text-right">Valor Unit.</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attention.services.map((s: any, i: number) => (
                      <React.Fragment key={`${s.code}-${i}`}>
                        {/* Fila de Datos Internos IPS */}
                        <tr className="border-t border-border/20 hover:bg-muted/5">
                          <td className="py-3 px-3 text-sm font-mono text-foreground/70">{s.code}</td>
                          <td className="py-3 px-3 text-sm text-foreground">
                            {s.description || s.descripcion || "Sin descripción"}
                          </td>
                          <td className="py-3 px-3 text-sm text-center tabular-nums">{s.quantity}</td>
                          <td className="py-3 px-3 text-sm text-right tabular-nums">{formatCOP(s.unitPrice)}</td>
                          <td className="py-3 px-3 text-sm text-right font-semibold tabular-nums">{formatCOP(s.unitPrice * s.quantity)}</td>
                        </tr>
                        {/* Fila de Datos Normativos RIPS */}
                        <tr className="bg-amber-50/20 border-b border-border/10">
                          <td colSpan={5} className="py-2 px-6 text-xs text-amber-800/90 leading-relaxed font-medium">
                            <span className="font-semibold text-amber-700/80 mr-2 uppercase text-[0.65rem] tracking-wider">CUPS Normativo:</span>
                            <span className="font-mono bg-amber-100/60 px-1.5 py-0.5 rounded text-amber-900 mr-2">
                              {s.cupsCode || "No definido"}
                            </span>
                            <span>{s.cupsDescription || "No definido"}</span>
                          </td>
                        </tr>
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center justify-between px-4 py-3 bg-background/90 border-t border-border/20 mt-4">
                  <span className="text-base font-mono font-semibold text-muted-foreground uppercase tracking-wider">Total</span>
                  <span className="text-lg font-bold text-primary tabular-nums">{formatCOP(total)}</span>
                </div>
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </div>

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
    </ScrollArea>
  );
}

