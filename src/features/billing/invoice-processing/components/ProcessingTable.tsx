import { useState, useMemo, useCallback } from "react";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  Timer,
  Eye,
  Download,
  Ban,
} from "lucide-react";
import {
  HideableKey,
  ProcessingTableProps,
  SortCol,
} from "@/features/billing/invoice-processing/types/invoice.types";
import { ProcessingInvoice } from "@/features/billing/medical-accounts/types/attentions.types";
import { formatDate, formatCOP, cn } from "@/shared/lib/utils";
import {
  STEP_CONFIG,
} from "@/features/billing/invoice-processing/utils/constants";
import {
  overallStatus,
  stepsCompleted,
  formatElapsed,
} from "@/features/billing/invoice-processing/utils";
import {
  MiniPipeline,
  PipelineZigzag,
} from "@/features/billing/invoice-processing/components";
import {
  Button,
  Card,
  Badge,
} from "@/components/ui";
import { TableSkeleton, DataTable, DataTableColumn } from "@/components/shared";
import { SortDir } from "@/shared/types/global.types";
import { SortIcon } from "@/shared/lib/utils/functions";
import { CancelModal } from "@/components/shared/modal/CancelModal";

export function ProcessingTable({
  invoices,
  expandedId,
  onToggle,
  onRetry,
  onViewDetail,
  onDownloadPdf,
  onCancelDian,
  onValidateMinsalud,
  validatingMinsaludId,
  historyMode,
  downloadingInvoiceId,
  cancellingInvoiceId,
  onResetFilters,
  pageSize,
  visibleCols,
  isLoading,
  serverPage,
  serverPageCount,
  onServerPageChange,
}: ProcessingTableProps) {
  const col = (key: HideableKey) => visibleCols.has(key);
  const [sortCol, setSortCol] = useState<SortCol | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [cancelTarget, setCancelTarget] = useState<ProcessingInvoice | null>(
    null,
  );
  const [cancelMotivo, setCancelMotivo] = useState("");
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
  const processed = useMemo(() => {
    let result = [...invoices];
    if (sortCol) {
      result.sort((a, b) => {
        let av: string | number = "";
        let bv: string | number = "";
        if (sortCol === "createdAt") {
          av = a.createdAt;
          bv = b.createdAt;
        } else if (sortCol === "flujo") {
          av = stepsCompleted(a);
          bv = stepsCompleted(b);
        }
        const cmp =
          typeof av === "number"
            ? av - (bv as number)
            : String(av).localeCompare(String(bv), undefined, {
                numeric: true,
                sensitivity: "base",
              });
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return result;
  }, [invoices, sortCol, sortDir]);

  const isConfirmCancelling =
    cancelTarget !== null && cancellingInvoiceId === cancelTarget.id;

  const dynamicColumns: DataTableColumn<ProcessingInvoice>[] = [];
  if (col("adquirenteNombre"))
    dynamicColumns.push({
      key: "adquirenteNombre",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Adquirente
        </span>
      ),
      className: "text-xs",
      render: (invoice: ProcessingInvoice) => invoice.adquirenteNombre,
    });
  if (col("adquirenteNumIdentificacion"))
    dynamicColumns.push({
      key: "adquirenteNumIdentificacion",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Nro Identificación
        </span>
      ),
      className: "text-xs font-mono",
      render: (invoice: ProcessingInvoice) => invoice.adquirenteNumIdentificacion,
    });
  if (col("numeroFactura"))
    dynamicColumns.push({
      key: "numeroFactura",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Nro Factura
        </span>
      ),
      className: "text-xs font-mono cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) => invoice.attentionId,
    });
  if (col("createdAt"))
    dynamicColumns.push({
      key: "createdAt",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Fecha
          <SortIcon active={sortCol === "createdAt"} dir={sortDir} />
        </span>
      ),
      className: "text-xs text-muted-foreground cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) => (
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3 shrink-0 text-muted-foreground" />
          {formatDate(invoice.createdAt)}
        </span>
      ),
      onSort: () => toggleSort("createdAt"),
    });
  if (col("flujo"))
    dynamicColumns.push({
      key: "flujo",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Flujo
          <SortIcon active={sortCol === "flujo"} dir={sortDir} />
        </span>
      ),
      className: "",
      render: (invoice: ProcessingInvoice) => {
        if (historyMode) {
          const badgeMap: Record<string, { label: string; className: string }> = {
            ANULADA: { label: "Anulada", className: "border-red-400 text-red-500 bg-red-400/10" },
            POR_RADICAR: { label: "Por Radicar", className: "border-emerald-400 text-emerald-500 bg-emerald-400/10" },
            RADICADA: { label: "Radicado", className: "border-emerald-400 text-emerald-500 bg-emerald-400/10" },
          };
          const badge = badgeMap[invoice.estado] ?? { label: invoice.estado, className: "" };
          return (
            <Badge variant="outline" className={cn("text-[0.625rem]", badge.className)}>
              {badge.label}
            </Badge>
          );
        }
        const done = stepsCompleted(invoice);
        return (
          <div className="flex flex-col gap-1">
            <MiniPipeline inv={invoice} />
            <p className="text-[0.625rem] text-muted-foreground">
              {done}/{STEP_CONFIG.length} pasos
            </p>
          </div>
        );
      },
      onSort: () => toggleSort("flujo"),
    });
  const columns: DataTableColumn<ProcessingInvoice>[] = [
    {
      key: "expand",
      header: "",
      className: "w-8",
      render: (invoice: ProcessingInvoice) => {
        if (historyMode) return null;
        const isExpanded = expandedId === invoice.id;
        return isExpanded ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        );
      },
    },
    ...dynamicColumns,
    {
      key: "actions",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Acciones
        </span>
      ),
      className: "",
      render: (invoice: ProcessingInvoice) => {
        const isDownloading = downloadingInvoiceId === invoice.id;
        const isCancelling = cancellingInvoiceId === invoice.id;

        return (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="gap-1 h-7 px-2.5 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetail(invoice);
              }}
            >
              <Eye className="h-3 w-3" />
              Ver detalles
            </Button>

            {!historyMode && invoice.estado === "FACTURADA" && onValidateMinsalud && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 border-primary/50 text-primary hover:bg-primary/10 text-xs"
                disabled={validatingMinsaludId === invoice.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onValidateMinsalud(invoice);
                }}
              >
                {validatingMinsaludId === invoice.id ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Validando...
                  </>
                ) : (
                  <>
                    <Loader2 className="h-3 w-3" />
                    Validar MinSalud
                  </>
                )}
              </Button>
            )}

            {historyMode && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 px-2"
                  disabled={isDownloading}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownloadPdf?.(invoice);
                  }}
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Descargando...
                    </>
                  ) : (
                    <>
                      <Download className="h-2 w-2" />
                      Descargar
                    </>
                  )}
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 border border-destructive/70 dark:border-red-500 dark:text-red-500 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                  disabled={isCancelling}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCancelTarget(invoice);
                  }}
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Anulando...
                    </>
                  ) : (
                    <>
                      <Ban className="h-3 w-3" />
                      Anular factura
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <Card className="flex flex-col flex-1 min-h-0 overflow-auto border-border/40">
        <TableSkeleton rows={pageSize} columns={columns.length} />
      </Card>
    );
  }
  return (
    <>
      <Card className="flex flex-col flex-1 min-h-0 overflow-auto border-border/40">
        <DataTable
          items={processed}
          columns={columns}
          pageSize={pageSize}
          rowKey={(inv) => inv.id}
          emptyMessage={
            "No se encontraron facturas con los filtros seleccionados."
          }
          onResetFilters={onResetFilters}
          expandedId={historyMode ? undefined : expandedId}
          serverPage={serverPage}
          serverPageCount={serverPageCount}
          onServerPageChange={onServerPageChange}
          expandedRow={
            historyMode
              ? undefined
              : (invoice: ProcessingInvoice) => {
                  const overall = overallStatus(invoice);
                  return (
                    <div className="flex flex-col gap-6 w-full p-4 px-32">
                      <div className="flex justify-between">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-medium">Detalle del flujo</span>
                        </div>
                        {overall === "completed" && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-background border border-border rounded-md px-3 py-1 w-fit">
                            <Timer className="h-3.5 w-3.5 text-primary" />
                            <span>Tiempo total de procesamiento:</span>
                            <span className="font-mono font-semibold text-foreground">
                              {formatElapsed(
                                Object.values(invoice.steps).reduce(
                                  (s, d) =>
                                    s +
                                    (typeof d === "object" && d && "elapsed" in d
                                      ? ((d as { elapsed?: number }).elapsed ?? 0)
                                      : 0),
                                  0,
                                ),
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                      <PipelineZigzag
                        inv={invoice}
                        onRetry={(stepLabel) => onRetry(invoice.id, stepLabel)}
                      />
                    </div>
                  );
                }
          }
          onRowClick={historyMode ? undefined : (invoice) => onToggle(invoice.id)}
        />
      </Card>

      <CancelModal
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCancelTarget(null);
            setCancelMotivo("");
          }
        }}
        motivo={cancelMotivo}
        setMotivo={setCancelMotivo}
        title="Anular factura"
        info={
          cancelTarget
            ? {
                id: cancelTarget.attentionId,
                patientName: cancelTarget.id,
                amount: formatCOP(cancelTarget.amount),
              }
            : undefined
        }
        onConfirm={() => {
          if (!cancelTarget || isConfirmCancelling) return;
          onCancelDian?.(cancelTarget);
          setCancelTarget(null);
          setCancelMotivo("");
        }}
      />
    </>
  );
}
