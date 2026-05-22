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
  STATUS_CONFIG,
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
  historyMode,
  downloadingInvoiceId,
  cancellingInvoiceId,
  onResetFilters,
  pageSize,
  visibleCols,
  isLoading,
}: ProcessingTableProps) {
  const col = (key: HideableKey) => visibleCols.has(key);
  const [sortCol, setSortCol] = useState<SortCol | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [cancelTarget, setCancelTarget] = useState<ProcessingInvoice | null>(
    null,
  );
  const [cancelMotivo, setCancelMotivo] = useState("");
  const toggleSort = useCallback(
    (col: SortCol) => {
      if (sortCol !== col) {
        setSortCol(col);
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
        if (sortCol === "id") {
          av = a.id;
          bv = b.id;
        } else if (sortCol === "patientName") {
          av = a.patientName;
          bv = b.patientName;
        } else if (sortCol === "patientId") {
          av = a.patientId;
          bv = b.patientId;
        } else if (sortCol === "entidadName") {
          av = a.entidadName;
          bv = b.entidadName;
        } else if (sortCol === "createdAt") {
          av = a.createdAt;
          bv = b.createdAt;
        } else if (sortCol === "flujo") {
          av = stepsCompleted(a);
          bv = stepsCompleted(b);
        } else if (sortCol === "status") {
          // Orden personalizado: pendiente primero, facturada después, luego cualquier otro
          const order: Record<string, number> = {
            error: 0,
            pending: 1,
            processing: 2,
            completed: 3,
          };
          const valA = order.hasOwnProperty(overallStatus(a))
            ? order[overallStatus(a)]
            : 99;
          const valB = order.hasOwnProperty(overallStatus(b))
            ? order[overallStatus(b)]
            : 99;
          return sortDir === "asc" ? valA - valB : valB - valA;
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
  if (col("id"))
    dynamicColumns.push({
      key: "id",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          ID Factura
          <SortIcon active={sortCol === "id"} dir={sortDir} />
        </span>
      ),
      className:
        "font-mono text-xs font-semibold text-primary cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) => invoice.id,
      onSort: () => toggleSort("id"),
    });
  if (col("patientName"))
    dynamicColumns.push({
      key: "patientName",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Paciente
          <SortIcon active={sortCol === "patientName"} dir={sortDir} />
        </span>
      ),
      className: "text-xs cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) => invoice.patientName,
      onSort: () => toggleSort("patientName"),
    });
  if (col("patientId"))
    dynamicColumns.push({
      key: "patientId",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Documento
          <SortIcon active={sortCol === "patientId"} dir={sortDir} />
        </span>
      ),
      className: "text-xs font-mono cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) =>
        invoice.patientId.replace(/^[A-Z]+-/, ""),
      onSort: () => toggleSort("patientId"),
    });
  if (col("entidadName"))
    dynamicColumns.push({
      key: "entidadName",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          ARL
          <SortIcon active={sortCol === "entidadName"} dir={sortDir} />
        </span>
      ),
      className: "text-xs text-muted-foreground cursor-pointer select-none",
      render: (invoice: ProcessingInvoice) => invoice.entidadName,
      onSort: () => toggleSort("entidadName"),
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
  if (col("status"))
    dynamicColumns.push({
      key: "status",
      header: (
        <span className="text-left text-xs font-semibold tracking-widest text-muted-foreground/70 py-2.5 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Estado
          <SortIcon active={sortCol === "status"} dir={sortDir} />
        </span>
      ),
      className: "",
      render: (invoice: ProcessingInvoice) => {
        const overall = overallStatus(invoice);
        const cfg = STATUS_CONFIG[overall];
        return (
          <Badge
            variant="outline"
            className={cn("text-left text-[0.625rem] gap-1", cfg.badgeClass)}
          >
            {overall === "processing" && (
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
            )}
            {cfg.label}
          </Badge>
        );
      },
      onSort: () => toggleSort("status"),
    });
  const columns: DataTableColumn<ProcessingInvoice>[] = [
    {
      key: "expand",
      header: "",
      className: "w-8",
      render: (invoice: ProcessingInvoice) => {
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
              className="gap-1 h-7 px-2.5 text-[0.625rem]"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetail(invoice);
              }}
            >
              <Eye className="h-3 w-3" />
              Ver detalles
            </Button>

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
                      Cancelando...
                    </>
                  ) : (
                    <>
                      <Ban className="h-3 w-3" />
                      Cancelar DIAN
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
      <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
        <TableSkeleton rows={pageSize} columns={columns.length} />
      </Card>
    );
  }
  return (
    <>
      <Card className="flex flex-col flex-1 min-h-0 overflow-hidden border-border/40">
        <DataTable
          items={processed}
          columns={columns}
          pageSize={pageSize}
          rowKey={(inv) => inv.id}
          emptyMessage={
            "No se encontraron facturas con los filtros seleccionados."
          }
          onResetFilters={onResetFilters}
          expandedId={expandedId}
          expandedRow={(invoice: ProcessingInvoice) => {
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
          }}
          onRowClick={(invoice) => onToggle(invoice.id)}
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
        info={
          cancelTarget
            ? {
                id: cancelTarget.id,
                patientName: cancelTarget.patientName,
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
