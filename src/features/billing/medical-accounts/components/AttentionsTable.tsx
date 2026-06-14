import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  FileText,
  Clock,
  Ban,
  Eye,
  AlertTriangle,
  Loader2,
  Lock,
} from "lucide-react";
import {
  MedicalAttention,
  HideableKey,
  AttentionsTableProps,
  SortCol,
} from "@/features/billing/medical-accounts/types/attentions.types";
import { invoiceService } from "@/shared/services/invoiceService";
import { billingService } from "@/features/billing/medical-accounts/service/billing.service";
import { formatCOP, cn, formatDate } from "@/shared/lib/utils";
import { DataTable, DataTableColumn, TableSkeleton } from "@/components/shared";
import { AttentionDetailDrawer } from "@/features/billing/medical-accounts/components/AttentionDetailDrawer";
import {
  MOTIVO_MAX,
} from "@/features/billing/medical-accounts/utils";
import { SortDir } from "@/shared/types/global.types";
import { SortIcon } from "@/shared/lib/utils/functions";
import {
  Button,
  Textarea,
  Badge,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Card,
  Checkbox,
  Label,
} from "@/components/ui/";

// TODO: delete this utility when real invoice numbers are implemented in the backend. This is only to simulate the presence of invoice numbers in the UI for testing the download and cancel features.
// Utilidad para simular numeroFactura en los billed
function addFakeInvoiceNumbers(
  attentions: MedicalAttention[],
): MedicalAttention[] {
  return attentions.map((att) =>
    att.status === "facturada" && !att.numeroFactura
      ? { ...att, numeroFactura: `FE-${att.id.slice(-6).toUpperCase()}` }
      : att,
  );
}

function normalizeAttentionStatus(
  status?: string,
): "abierta" | "cerrada" | "facturada" {
  if (status === "abierta" || status === "cerrada" || status === "facturada")
    return status;
  return "cerrada";
}

const STATUS_BADGE: Record<ReturnType<typeof normalizeAttentionStatus>, { label: string; className: string }> = {
  abierta: { label: "Abierta", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cerrada: { label: "Cerrada", className: "bg-amber-50 text-amber-700 border-amber-200" },
  facturada: { label: "Facturada", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const MEDIO_PAGO_LABEL: Record<number, string> = {
  10: "Efectivo",
  45: "Transferencia",
};

export function AttentionsTable({
  attentions,
  pageSize,
  onResetFilters,
  isLoading,
  visibleCols,
  onBilled,
  serverPage,
  serverPageCount,
  onServerPageChange,
}: AttentionsTableProps) {
  const [selectedAttention, setSelectedAttention] =
    useState<MedicalAttention | null>(null);
  const [cancelTarget, setCancelTarget] = useState<MedicalAttention | null>(
    null,
  );
  const [cancelMotivo, setCancelMotivo] = useState("");
  const [closeMotivo, setCloseMotivo] = useState("");
  const [billingId, setBillingId] = useState<string | null>(null);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [closeTarget, setCloseTarget] = useState<MedicalAttention | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [sortCol, setSortCol] = useState<SortCol | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [billTarget, setBillTarget] = useState<MedicalAttention | null>(null);
  const [billNote, setBillNote] = useState("");
  const [billAccepted, setBillAccepted] = useState(false);
  const col = (key: HideableKey) => visibleCols.has(key);

  // Sorting logic
  const sortedAttentions = useMemo(() => {
    // if (!sortCol) return attentions; // No mezclar el orden original con el agregado por addFakeInvoiceNumbers
    // return [...attentions].sort((a, b) => {});
    const withNumbers = addFakeInvoiceNumbers(attentions);
    if (!sortCol) return withNumbers;
    return [...withNumbers].sort((a, b) => {
      if (sortCol === "date") {
        const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
        return sortDir === "asc" ? diff : -diff;
      }
      if (sortCol === "totalAmount") {
        const diff = a.totalAmount - b.totalAmount;
        return sortDir === "asc" ? diff : -diff;
      }
      if (sortCol === "status") {
        // Orden personalizado: pendiente primero, facturada después, luego cualquier otro
        const order: Record<string, number> = { abierta: 0, cerrada: 1, facturada: 2 };
        const statusA = a.status ?? "pending_billing";
        const statusB = b.status ?? "pending_billing";
        const valA = order.hasOwnProperty(statusA) ? order[statusA] : 99;
        const valB = order.hasOwnProperty(statusB) ? order[statusB] : 99;
        return sortDir === "asc" ? valA - valB : valB - valA;
      }
      const cmp = String(a[sortCol]).localeCompare(String(b[sortCol]), undefined, { numeric: true, sensitivity: "base" });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [attentions, sortCol, sortDir]);

  const openBillDialog = useCallback((attention: MedicalAttention) => {
    setBillTarget(attention);
    setBillNote(attention.nota ?? "");
    setBillAccepted(false);
  }, []);

  const confirmBill = useCallback(async () => {
    if (!billTarget) return;
    setBillingId(billTarget.id);
    try {
      const factura = await invoiceService.emitirFactura({
        cuentaMedicaId: billTarget.id,
        nota: billNote.trim() || null,
        pago: {
          cod_medio_pago: String(billTarget.codMedioPago ?? "45"),
          id_banco: billTarget.idBanco ?? null,
          referencia: billTarget.referencia ?? null,
          valor: billTarget.codMedioPago ? billTarget.totalAmount : null,
          comprobanteArchivoId: billTarget.urlComprobante ?? null,
        },
      });
      const cufe = factura.respuestaDian.claveDocumento ?? "";
      toast.success(`Factura emitida`, {
        description: `Paciente: ${billTarget.patientName} — ${formatCOP(billTarget.totalAmount)}`,
      });
      onBilled?.(billTarget.id, cufe);
      setBillTarget(null);
      setBillNote("");
      setBillAccepted(false);
    } catch (err: any) {
      toast.error("Error al emitir la factura", {
        description: "Intente nuevamente o contacte al área de soporte.",
      });
    } finally {
      setBillingId(null);
    }
  }, [billTarget, billNote, onBilled]);

  const handleCloseAccount = useCallback(
    async () => {
      if (!closeTarget) return;
      if (!closeMotivo.trim()) {
        toast.error("El motivo de cierre es obligatorio");
        return;
      }
      setClosingId(closeTarget.id);
      try {
        await billingService.closeAccount(closeTarget.id, closeMotivo.trim());
        toast.success("Cuenta cerrada", {
          description: `Paciente: ${closeTarget.patientName}`,
        });
        onBilled?.(closeTarget.id, "");
        setCloseMotivo("");
      } catch (err: any) {
        toast.error("Error al cerrar la cuenta", {
          description: "Intente nuevamente o contacte al área de soporte.",
        });
      } finally {
        setClosingId(null);
        setCloseTarget(null);
      }
    },
    [closeTarget, closeMotivo, onBilled],
  );

  const handleDownloadPdf = useCallback(
    async (att: MedicalAttention & { numeroFactura?: string }) => {
      if (!att.numeroFactura) return;
      setDownloadingId(att.id);
      try {
        await invoiceService.downloadZipToFile(att.numeroFactura);
        toast.success(`ZIP descargado: ${att.numeroFactura}`);
      } catch (err: any) {
        toast.error("Error al descargar el ZIP", { description: "Intente nuevamente." });
      } finally {
        setDownloadingId(null);
      }
    },
    [],
  );

  const handleConfirmCancel = useCallback(() => {
    if (!cancelTarget) return;
    toast.success(
      `Factura de la atención ${cancelTarget.id} cancelada ante la DIAN`,
      {
        description: `Paciente: ${cancelTarget.patientName}`,
      },
    );
    setCancelTarget(null);
    setCancelMotivo("");
    setCancelFromDrawer(false);
  }, [cancelTarget]);

  const toggleSort = useCallback(
    (c: SortCol) => {
      if (sortCol !== c) {
        setSortCol(c);
        setSortDir("asc");
      } else if (sortDir === "asc") {
        setSortDir("desc");
      } else if (sortDir === "desc") {
        setSortCol(null);
        setSortDir("asc");
      }
    },
    [sortCol, sortDir],
  );

  // Columns config for DataTable
  const columns: DataTableColumn<MedicalAttention>[] = [
    {
      key: "patientName",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("patientName")}
        >
          Paciente
          <SortIcon active={sortCol === "patientName"} dir={sortDir} />
        </span>
      ),
      render: (att: MedicalAttention) => (
        <span className="text-left text-xs font-medium">{att.patientName}</span>
      ),
    },
    col("patientId") && {
      key: "patientId",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("patientId")}
        >
          Documento
          <SortIcon active={sortCol === "patientId"} dir={sortDir} />
        </span>
      ),
      render: (att: MedicalAttention) => (
        <span className="text-left text-xs font-mono">
          {att.patientId.replace(/^[A-Z]+-/, "")}
        </span>
      ),
    },
    col("entidadName") && {
      key: "entidadName",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("entidadName")}
        >
          Entidad
          <SortIcon active={sortCol === "entidadName"} dir={sortDir} />
        </span>
      ),
      render: (att: MedicalAttention) => (
        <span className="text-left text-xs text-muted-foreground">
          {att.entidadName}
        </span>
      ),
    },
    col("date") && {
      key: "date",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("date")}
        >
          Fecha
          <SortIcon active={sortCol === "date"} dir={sortDir} />
        </span>
      ),
      render: (att: MedicalAttention) => (
        <span className="text-left flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
          <Clock className="h-3 w-3 shrink-0 text-muted-foreground" />
          {formatDate(att.date)}
        </span>
      ),
    },
    {
      key: "status",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("status")}
        >
          Estado
          <SortIcon active={sortCol === "status"} dir={sortDir} />
        </span>
      ),
      render: (att: MedicalAttention) => {
        const st = normalizeAttentionStatus(att.status);
        const badge = STATUS_BADGE[st];
        return (
          <Badge className={`rounded-md text-[0.65rem] font-medium border ${badge.className}`} variant="outline">
            {badge.label}
          </Badge>
        );
      },
    },
    col("totalAmount") && {
      key: "totalAmount",
      header: (
        <span
          className="text-left cursor-pointer text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          onClick={() => toggleSort("totalAmount")}
        >
          Monto
          <SortIcon active={sortCol === "totalAmount"} dir={sortDir} />
        </span>
      ),
      className: "text-left",
      render: (att: MedicalAttention) => (
        <span className="text-left font-mono text-xs font-semibold tabular-nums">
          {formatCOP(att.totalAmount)}
        </span>
      ),
    },
    {
      key: "actions",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Acciones
        </span>
      ),
      className: "flex",
      render: (att: MedicalAttention) => {
        const normalizedStatus = normalizeAttentionStatus(att.status);

        return (
          <div className="flex items-center justify-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="gap-1 h-7 px-2.5 text-[0.625rem]"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedAttention(att);
              }}
            >
              <Eye className="h-3 w-3" /> Ver detalles
            </Button>

            {normalizedStatus === "abierta" ? (
              <Button
                size="sm"
                variant="outline"
                className="gap-1 h-7 px-2.5 text-[0.625rem] border-amber-200 text-amber-700 hover:bg-amber-50"
                onClick={(e) => {
                  e.stopPropagation();
                  setCloseTarget(att);
                }}
                disabled={closingId === att.id}
              >
                {closingId === att.id ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Cerrando...
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" />
                    Cerrar cuenta
                  </>
                )}
              </Button>
            ) : null}

            {normalizedStatus === "cerrada" ? (
              <Button
                size="sm"
                aria-label="Facturar"
                onClick={() => openBillDialog(att)}
                className="gap-1 h-7 px-2.5 text-[0.625rem]"
                disabled={billingId === att.id}
              >
                {billingId === att.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <FileText className="h-3 w-3" />
                    Facturar
                  </>
                )}
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ].filter(Boolean) as DataTableColumn<MedicalAttention>[];

  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [cancelFromDrawer, setCancelFromDrawer] = useState(false);

  const handleCancelDialogClose = () => {
    if (cancelMotivo.trim()) {
      setShowConfirmClose(true);
    } else {
      setCancelTarget(null);
      setCancelMotivo("");
      setCancelFromDrawer(false);
    }
  };

  const confirmCloseDialog = () => {
    setShowConfirmClose(false);
    setCancelTarget(null);
    setCancelMotivo("");
    setCancelFromDrawer(false);
  };

  const handleCloseDetail = useCallback(() => setSelectedAttention(null), []);
  const handleNavigateDetail = useCallback(setSelectedAttention, []);
  const handleCancelFromDetail = useCallback((att: MedicalAttention) => {
    setCancelTarget(att);
    setCancelFromDrawer(true);
  }, []);

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-4">
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-border/40 lg:flex-[3] lg:min-w-0">
          {isLoading ? (
            <TableSkeleton rows={8} columns={columns.length} />
          ) : (
            <DataTable
              items={sortedAttentions}
              columns={columns}
              pageSize={pageSize}
              emptyMessage="Sin resultados"
              onResetFilters={onResetFilters}
              rowKey={(att) => att.id}
              serverPage={serverPage}
              serverPageCount={serverPageCount}
              onServerPageChange={onServerPageChange}
            />
          )}
        </Card>

        <div className="min-h-0 flex-1 lg:flex-[2] lg:min-w-0">
          {selectedAttention ? (
            <AttentionDetailDrawer
              attention={selectedAttention}
              onClose={handleCloseDetail}
              onBill={openBillDialog}
              allItems={sortedAttentions}
              onNavigate={handleNavigateDetail}
              onCancel={handleCancelFromDetail}
              onDownloadPdf={handleDownloadPdf}
              downloadingId={downloadingId}
            />
          ) : (
            <Card className="flex min-h-0 flex-1 items-center justify-center border-dashed border-border/60 bg-muted/10 p-6">
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Detalle de atencion
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Selecciona una atencion para ver la informacion.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Modal de cancelación */}
      <Dialog
        open={!!cancelTarget && !showConfirmClose}
        onOpenChange={(open) => {
          if (!open) handleCancelDialogClose();
        }}
      >
        <DialogContent
          className="max-w-md max-h-[calc(100dvh-2rem)] gap-0 p-0 overflow-y-auto"
          overlayClassName={cancelFromDrawer ? "hidden" : undefined}
          onInteractOutside={(e) => {
            e.preventDefault();
            handleCancelDialogClose();
          }}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            handleCancelDialogClose();
          }}
        >
          {/* Icon + title */}
          <div className="flex items-start gap-4 p-5 pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1 pr-4">
              <DialogTitle className="text-sm font-semibold text-foreground">
                Cancelar ante la DIAN
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Solicitud de anulación irreversible. No puede deshacerse una vez
                confirmada.
              </p>
            </div>
          </div>

          {/* Patient info box */}
          {cancelTarget && (
            <div className="mx-5 mb-4 rounded-lg border border-destructive/20 bg-destructive/5 divide-y divide-destructive/10">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">
                  Atención
                </span>
                <span className="text-xs font-mono font-semibold text-foreground">
                  {cancelTarget.id}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">
                  Paciente
                </span>
                <span className="text-xs font-medium text-foreground">
                  {cancelTarget.patientName}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground">
                  Monto
                </span>
                <span className="text-xs font-bold text-destructive/80">
                  {formatCOP(cancelTarget.totalAmount)}
                </span>
              </div>
            </div>
          )}

          {/* Motivo with char counter */}
          <div className="px-5 pb-5">
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Motivo de cancelación <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Textarea
                placeholder="Describa detalladamente el motivo de la anulación..."
                value={cancelMotivo}
                onChange={(e) =>
                  setCancelMotivo(e.target.value.slice(0, MOTIVO_MAX))
                }
                className="text-xs resize-none h-24 pb-7"
              />
              <span
                className={cn(
                  "absolute bottom-2 right-3 text-[0.625rem] tabular-nums pointer-events-none",
                  cancelMotivo.length >= MOTIVO_MAX
                    ? "text-destructive font-semibold"
                    : cancelMotivo.length > MOTIVO_MAX * 0.85
                      ? "text-amber-500"
                      : "text-muted-foreground/50",
                )}
              >
                {cancelMotivo.length}/{MOTIVO_MAX}
              </span>
            </div>
          </div>

          <DialogFooter className="px-5 pb-5 pt-3.5 gap-2 sm:gap-2 border-t border-border/40 bg-muted/10">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleCancelDialogClose}
            >
              Cancelar
            </Button>
            <Button
              className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
              disabled={!cancelMotivo.trim()}
              onClick={handleConfirmCancel}
            >
              <Ban className="h-3.5 w-3.5" />
              Confirmar anulación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmación de cierre si hay texto escrito */}
      <Dialog open={showConfirmClose} onOpenChange={setShowConfirmClose}>
        <DialogContent className="max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/20">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold">
                ¿Salir sin guardar?
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Se perderá el motivo que escribiste. ¿Seguro que quieres salir?
              </p>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowConfirmClose(false)}
            >
              Volver
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={confirmCloseDialog}
            >
              Salir y descartar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cerrar cuenta */}
      <Dialog open={!!closeTarget} onOpenChange={(open) => { if (!open) { setCloseTarget(null); setCloseMotivo(""); } }}>
        <DialogContent className="max-w-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/20">
              <Lock className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold">
                Cerrar cuenta médica
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-1">
                ¿Cerrar la cuenta de{" "}
                <span className="font-medium text-foreground">{closeTarget?.patientName}</span>{" "}
                con{" "}
                <span className="font-medium text-foreground">{closeTarget?.entidadName}</span>?
                {" "}Una vez cerrada, estará disponible para facturar.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="close-motivo" className="text-xs font-semibold text-foreground mb-1.5 block">
              Motivo de cierre <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="close-motivo"
              placeholder="Describa el motivo de cierre de esta cuenta médica..."
              value={closeMotivo}
              onChange={(e) => setCloseMotivo(e.target.value)}
              rows={3}
              className="text-xs resize-none"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-2 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => { setCloseTarget(null); setCloseMotivo(""); }}
              disabled={!!closingId}
            >
              Cancelar
            </Button>
            <Button
              variant="default"
              className="flex-1"
              onClick={handleCloseAccount}
              disabled={!!closingId || !closeMotivo.trim()}
            >
              {closingId ? "Cerrando..." : "Cerrar cuenta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmar factura */}
      <Dialog open={!!billTarget} onOpenChange={(open) => { if (!open) { setBillTarget(null); setBillNote(""); setBillAccepted(false); } }}>
        <DialogContent className="max-w-md">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20">
              <FileText className="h-4 w-4 text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-sm font-semibold">
                Confirmar emisión de factura
              </DialogTitle>
              <div className="text-xs text-muted-foreground mt-1.5 space-y-1">
                <p>
                  <span className="font-medium text-foreground">{billTarget?.patientName}</span>
                  {" — "}
                  <span className="font-medium text-foreground">{billTarget?.entidadName}</span>
                </p>
                <p>
                  Monto: <span className="font-medium text-foreground">{billTarget ? formatCOP(billTarget.totalAmount) : ""}</span>
                </p>
                {billTarget?.codMedioPago && (
                  <p>
                    Medio de pago: {MEDIO_PAGO_LABEL[billTarget.codMedioPago] ?? String(billTarget.codMedioPago)}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="bill-note" className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Nota (opcional)
            </Label>
            <Textarea
              id="bill-note"
              value={billNote}
              onChange={(e) => setBillNote(e.target.value)}
              placeholder="Añadir nota a la factura..."
              rows={3}
              className="resize-none"
            />
          </div>
          <div className="mt-3 flex items-start gap-2">
            <Checkbox
              id="bill-accept"
              checked={billAccepted}
              onCheckedChange={(checked) => setBillAccepted(!!checked)}
              className="mt-0.5"
            />
            <Label htmlFor="bill-accept" className="text-xs leading-relaxed text-muted-foreground cursor-pointer">
              Acepto haber revisado la información correspondiente a la factura a generar
            </Label>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => { setBillTarget(null); setBillNote(""); setBillAccepted(false); }}
              disabled={!!billingId}
            >
              Cancelar
            </Button>
            <Button
              variant="default"
              className="flex-1"
              onClick={confirmBill}
              disabled={!!billingId || !billAccepted}
            >
              {billingId ? "Emitiendo..." : "Confirmar factura"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
