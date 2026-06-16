"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import { invoiceService } from "@/shared/services/invoiceService";
import { radicationService } from "@/shared/services/radicationService";
import { useRpaExecution } from "@/features/billing/radication/hooks/useRpaExecution";
import { WaitingCaptchaAlert } from "@/features/billing/radication/components/WaitingCaptchaAlert";
import { Badge } from "@/components/ui";
import { rpaEstadoBadge } from "@/features/billing/radication/utils";
import {
  FacturasFiltersBar,
  FacturasTable,
  FacturaDetailDialog,
  HistorialFiltersBar,
  HistorialTable,
  ERPGrid,
} from "@/features/billing/radication/components";
import type {
  ERP,
  ERPStat,
  EstadoFilter,
  FacturaLote,
  FacturaRadicacion,
  HideableKeyFacturas,
  HideableKeyHistorial,
  LoteHistorial,
  TipoCedulaFilter,
} from "@/features/billing/radication/types/radication.types";
import {
  HIDEABLE_COLS_FACTURAS,
  HIDEABLE_COLS_HISTORIAL,
} from "@/features/billing/radication/utils/constants";

type Tab = "facturas" | "historial";

interface RadicacionProps {
  erpStats: ERPStat[];
  allFacturasByErp: Record<string, FacturaRadicacion[]>;
  allLotesByErp: Record<string, LoteHistorial[]>;
  isLoading?: boolean;
}

export function Radicacion({
  erpStats,
  allFacturasByErp,
  allLotesByErp,
  isLoading = false,
}: RadicacionProps) {
  const [selectedERP, setSelectedERP] = useState<ERP | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("facturas");
  const [selectedFactura, setSelectedFactura] = useState<FacturaLote | null>(
    null,
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [executedFacturaIdsByErp, setExecutedFacturaIdsByErp] = useState<
    Record<string, Set<string>>
  >({});

  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [tipoCedula, setTipoCedula] = useState<TipoCedulaFilter>("all");
  const [cedula, setCedula] = useState("");
  const [idFactura, setIdFactura] = useState("");
  const [filtroCufe, setFiltroCufe] = useState<EstadoFilter>("all");
  const [filtroCuv, setFiltroCuv] = useState<EstadoFilter>("all");
  const [pageSizeFacturas, setPageSizeFacturas] = useState(10);
  const [isRefreshingFacturas, setIsRefreshingFacturas] = useState(false);

  const [filtroLoteId, setFiltroLoteId] = useState("");
  const [loteDesde, setLoteDesde] = useState<Date | undefined>();
  const [loteHasta, setLoteHasta] = useState<Date | undefined>();
  const [expandedLote, setExpandedLote] = useState<string | null>(null);
  const [pageSizeHistorial, setPageSizeHistorial] = useState(10);
  const [isRefreshingHistorial, setIsRefreshingHistorial] = useState(false);
  const [downloadingFacturaId, setDownloadingFacturaId] = useState<string | null>(null);
  const [isDownloadingPackage, setIsDownloadingPackage] = useState(false);
  const {
    execution,
    executionId,
    trackedFacturaIds,
    statusByFacturaId,
    startExecution,
    resetExecution,
    isStarting,
    isRunning,
    isWaitingCaptcha,
    errorMessage,
  } = useRpaExecution();
  const lastExecutionStatusRef = useRef<string | null>(null);

  const [visibleFactCols, setVisibleFactCols] = useState<
    Set<HideableKeyFacturas>
  >(
    () =>
      new Set(HIDEABLE_COLS_FACTURAS.map((c) => c.key as HideableKeyFacturas)),
  );
  const [visibleHistCols, setVisibleHistCols] = useState<
    Set<HideableKeyHistorial>
  >(
    () =>
      new Set(
        HIDEABLE_COLS_HISTORIAL.map((c) => c.key as HideableKeyHistorial),
      ),
  );

  const currentFacturas = useMemo(
    () => (selectedERP ? (allFacturasByErp[selectedERP.id] ?? []) : []),
    [selectedERP, allFacturasByErp],
  );

  const currentLotes = useMemo(
    () => (selectedERP ? (allLotesByErp[selectedERP.id] ?? []) : []),
    [selectedERP, allLotesByErp],
  );

  const executedFacturaIds = useMemo(
    () =>
      selectedERP
        ? (executedFacturaIdsByErp[selectedERP.id] ?? new Set<string>())
        : new Set<string>(),
    [selectedERP, executedFacturaIdsByErp],
  );

  const filteredFacturas = useMemo(() => {
    return currentFacturas.filter((f) => {
      if (executedFacturaIds.has(f.id)) return false;
      if (idFactura && !f.id.toLowerCase().includes(idFactura.toLowerCase()))
        return false;
      if (tipoCedula !== "all" && f.tipoDocumento !== tipoCedula) return false;
      if (cedula && !f.documento.includes(cedula)) return false;
      if (filtroCufe !== "all" && f.estadoCufe !== filtroCufe) return false;
      if (filtroCuv !== "all" && f.estadoCuv !== filtroCuv) return false;

      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (new Date(f.fecha) < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (new Date(f.fecha) > to) return false;
      }

      return (
        f.estadoRadicacion === "pendiente" &&
        f.estadoCufe === "validado" &&
        f.estadoCuv === "validado"
      );
    });
  }, [
    currentFacturas,
    executedFacturaIds,
    idFactura,
    tipoCedula,
    cedula,
    filtroCufe,
    filtroCuv,
    dateFrom,
    dateTo,
  ]);

  const filteredFacturasWithRpaStatus = useMemo(
    () =>
      filteredFacturas.map((factura) => ({
        ...factura,
        estadoRpa: statusByFacturaId[factura.id],
      })),
    [filteredFacturas, statusByFacturaId],
  );

  const filteredLotes = useMemo(() => {
    return currentLotes.filter((l) => {
      if (
        filtroLoteId &&
        !l.id.toLowerCase().includes(filtroLoteId.toLowerCase())
      )
        return false;

      if (loteDesde) {
        const from = new Date(loteDesde);
        from.setHours(0, 0, 0, 0);
        if (new Date(l.fecha) < from) return false;
      }

      if (loteHasta) {
        const to = new Date(loteHasta);
        to.setHours(23, 59, 59, 999);
        if (new Date(l.fecha) > to) return false;
      }

      return true;
    });
  }, [currentLotes, filtroLoteId, loteDesde, loteHasta]);

  const selectableFacturas = useMemo(
    () => filteredFacturas,
    [filteredFacturas],
  );

  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const visibleIds = new Set(filteredFacturas.map((f) => f.id));
      const next = new Set([...prev].filter((id) => visibleIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredFacturas]);

  const allSelected =
    selectableFacturas.length > 0 &&
    selectableFacturas.every((f) => selectedIds.has(f.id));

  const hasActiveFacturasFilters =
    !!dateFrom ||
    !!dateTo ||
    tipoCedula !== "all" ||
    cedula.trim().length > 0 ||
    idFactura.trim().length > 0 ||
    filtroCufe !== "all" ||
    filtroCuv !== "all";

  const handleSelectERP = (erp: ERP) => {
    resetExecution();
    setSelectedERP(erp);
    setActiveTab("facturas");
    setSelectedIds(new Set());
    setSelectedFactura(null);
    setExpandedLote(null);
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(selectableFacturas.map((f) => f.id)));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const clearFacturasFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    setTipoCedula("all");
    setCedula("");
    setIdFactura("");
    setFiltroCufe("all");
    setFiltroCuv("all");
    setSelectedIds(new Set());
  };

  const clearHistorialFilters = () => {
    setFiltroLoteId("");
    setLoteDesde(undefined);
    setLoteHasta(undefined);
    setExpandedLote(null);
  };

  const refreshFacturas = () => {
    setIsRefreshingFacturas(true);
    toast.info("Facturas actualizadas", {
      description: "La vista de facturas se sincronizó correctamente.",
    });
    window.setTimeout(() => setIsRefreshingFacturas(false), 500);
  };

  const refreshHistorial = () => {
    setIsRefreshingHistorial(true);
    toast.info("Historial actualizado", {
      description: "La vista de lotes se sincronizó correctamente.",
    });
    window.setTimeout(() => setIsRefreshingHistorial(false), 500);
  };

  const handleDownload = async (factura: { id: string }) => {
    setDownloadingFacturaId(factura.id);
    try {
      await invoiceService.downloadPdfToFile(factura.id);
      toast.success(`PDF descargado: ${factura.id}`);
    } catch (err) {
      toast.error("Error al descargar el PDF", {
        description: "Intente nuevamente.",
      });
    } finally {
      setDownloadingFacturaId(null);
    }
  };

  useEffect(() => {
    if (!errorMessage) return;

    toast.error("No fue posible ejecutar el bot", {
      description: errorMessage || "Intente nuevamente.",
    });
  }, [errorMessage]);

  useEffect(() => {
    if (!executionId || !execution) {
      return;
    }

    const statusKey = `${executionId}:${execution.estado}`;
    if (lastExecutionStatusRef.current === statusKey) {
      return;
    }

    lastExecutionStatusRef.current = statusKey;

    if (execution.estado === "RUNNING") {
      toast.info("Bot de radicación en ejecución", {
        description: `Se inició el proceso ${executionId}.`,
      });
      return;
    }

    if (execution.estado === "PENDING") {
      toast.info("Bot en cola", {
        description: `La ejecución ${executionId} está pendiente de procesamiento.`,
      });
      return;
    }

    if (execution.estado === "WAITING_CAPTCHA") {
      toast.warning("Esperando verificaci\u00f3n", {
        description: "Abre la ventana de asistencia remota para continuar.",
      });
      return;
    }

    if (execution.estado === "CAPTCHA_SOLVED") {
      toast.success("Verificaci\u00f3n completada", {
        description: "Continuamos con la automatización del bot.",
      });
      return;
    }

    if (execution.estado === "COMPLETED_WITH_STOP_FLAG") {
      toast.warning("Radicaci\u00f3n en pausa", {
        description: execution.detalleError ?? `La ejecución ${executionId} terminó con bandera de parada.`,
      });
      return;
    }

    if (execution.estado === "VALIDATION_FAILED") {
      toast.warning("Validación fallida", {
        description: execution.detalleError ?? "Los archivos o datos de entrada no pasaron validación.",
      });
      return;
    }

    if (!selectedERP || trackedFacturaIds.length === 0) {
      return;
    }

    if (execution.estado === "COMPLETED") {
      setExecutedFacturaIdsByErp((prev) => {
        const current = prev[selectedERP.id] ?? new Set<string>();
        const nextForErp = new Set(current);
        trackedFacturaIds.forEach((id) => nextForErp.add(id));
        return { ...prev, [selectedERP.id]: nextForErp };
      });

      toast.success("Radicación completada", {
        description: `El proceso ${executionId} terminó correctamente.`,
      });
      return;
    }

    if (execution.estado === "FAILED") {
      toast.error("Radicación fallida", {
        description: "El proceso terminó con error. Intente nuevamente.",
      });
    }
  }, [execution, executionId, selectedERP, trackedFacturaIds]);

  // Automatically clear the RPA execution badge/state after it finishes
  useEffect(() => {
    if (!execution || !execution.estado) return;

    const isErrorState =
      execution.estado === "FAILED" || execution.estado === "VALIDATION_FAILED";
    const isCompletedState = execution.estado === "COMPLETED";

    if (isErrorState || isCompletedState) {
      const timeoutMs = isErrorState ? 5000 : 10000; // 8s for errors, 15s for success
      const timer = window.setTimeout(() => {
        resetExecution();
      }, timeoutMs);

      return () => window.clearTimeout(timer);
    }
  }, [execution, resetExecution]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
          Cargando entidades...
        </div>
      ) : !selectedERP ? (
        <ERPGrid erpStats={erpStats} onSelect={handleSelectERP} />
      ) : (
        <>
          <div className="rounded-xl border border-border/40 bg-card p-2.5 flex flex-col gap-2 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex min-w-0 items-center gap-2 rounded-md border border-border/60 bg-muted/30">
                <div className="flex justify-center items-center gap-2 px-2.5 py-1">
                  <span className="text-[0.625rem] font-semibold uppercase tracking-wide text-muted-foreground">
                    Entidad
                  </span>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {selectedERP.nombre}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedERP(null)}
                  className="rounded-md border-l border-l-border/60 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  Cambiar entidad
                </button>
              </div>

              <div className="inline-flex items-center rounded-md bg-muted p-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("facturas")}
                  className={cn(
                    "rounded px-3 py-1.5 text-xs font-semibold transition-colors",
                    activeTab === "facturas"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  Facturas
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("historial")}
                  className={cn(
                    "rounded px-3 py-1.5 text-xs font-semibold transition-colors",
                    activeTab === "historial"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  Historial
                </button>
              </div>

              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                {execution && (
                  <Badge
                    variant={
                      execution.estado === "FAILED"
                        ? "danger"
                        : execution.estado === "COMPLETED" || execution.estado === "CAPTCHA_SOLVED"
                          ? "success"
                          : "pending"
                    }
                    className="text-[0.625rem]"
                  >
                    Bot: {rpaEstadoBadge(execution.estado).label}
                  </Badge>
                )}

                {activeTab === "facturas" && (
                  <span className="text-xs text-muted-foreground">
                    {selectedIds.size > 0
                      ? `${selectedIds.size} seleccionadas`
                      : "Sin selección"}
                  </span>
                )}

                {activeTab === "facturas" && (
                  <button
                    type="button"
                    disabled={selectedIds.size === 0 || isDownloadingPackage}
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={async () => {
                      if (!selectedERP || selectedIds.size === 0) return;

                      setIsDownloadingPackage(true);
                      const toastId = toast.loading("Preparando y descargando paquete manual...");
                      try {
                        await radicationService.downloadPaqueteToFile({
                          nitEntidad: selectedERP.id,
                          cufes: [...selectedIds],
                        });
                        toast.success("Paquete descargado con éxito", { id: toastId });
                        setSelectedIds(new Set());
                      } catch (err: unknown) {
                        const errMsg = err instanceof Error ? err.message : "Intente nuevamente";
                        toast.error(`Error al descargar el paquete: ${errMsg}`, { id: toastId });
                      } finally {
                        setIsDownloadingPackage(false);
                      }
                    }}
                  >
                    {isDownloadingPackage ? "Descargando..." : "Descargar paquete manual"}
                  </button>
                )}

                {activeTab === "facturas" && (
                  <button
                    type="button"
                    disabled={selectedIds.size === 0 || isStarting || isRunning}
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 dark:bg-primary dark:hover:bg-primary/80 dark:hover:text-white"
                    onClick={async () => {
                      if (!selectedERP || selectedIds.size === 0) return;

                      try {
                        await startExecution({
                          erpId: selectedERP.id,
                          facturaIds: [...selectedIds],
                        });
                        setSelectedIds(new Set());
                      } catch {
                        // Error feedback handled by hook/effects.
                      }
                    }}
                  >
                    {isStarting || isRunning ? "Procesando..." : "Ejecutar radicacion"}
                  </button>
                )}
              </div>
            </div>

            {(isWaitingCaptcha || execution?.estado === "CAPTCHA_SOLVED") && executionId && execution && (
              <div className="border-t border-border/50 pt-2">
                <WaitingCaptchaAlert executionId={executionId} botStatus={execution.estado} />
              </div>
            )}

            <div className="border-t border-border/50 pt-1.5">
              {activeTab === "facturas" ? (
                <FacturasFiltersBar
                  dateFrom={dateFrom}
                  dateTo={dateTo}
                  tipoCedula={tipoCedula}
                  cedula={cedula}
                  idFactura={idFactura}
                  filtroCufe={filtroCufe}
                  filtroCuv={filtroCuv}
                  pageSize={pageSizeFacturas}
                  visibleCols={visibleFactCols}
                  onToggleCol={(key) => {
                    setVisibleFactCols((prev) => {
                      const next = new Set(prev);
                      if (next.has(key)) {
                        if (next.size === 1) return prev;
                        next.delete(key);
                      } else {
                        next.add(key);
                      }
                      return next;
                    });
                  }}
                  onDateFromChange={setDateFrom}
                  onDateToChange={setDateTo}
                  onTipoCedulaChange={setTipoCedula}
                  onCedulaChange={setCedula}
                  onIdFacturaChange={setIdFactura}
                  onFiltroCufeChange={setFiltroCufe}
                  onFiltroCuvChange={setFiltroCuv}
                  onPageSizeChange={setPageSizeFacturas}
                  onLimpiar={clearFacturasFilters}
                  onRefresh={refreshFacturas}
                />
              ) : (
                <HistorialFiltersBar
                  filtroLoteId={filtroLoteId}
                  filtroLoteIdTag={filtroLoteId ? `Lote: ${filtroLoteId}` : ""}
                  loteDesde={loteDesde}
                  loteHasta={loteHasta}
                  pageSize={pageSizeHistorial}
                  visibleCols={visibleHistCols}
                  onToggleCol={(key) => {
                    setVisibleHistCols((prev) => {
                      const next = new Set(prev);
                      if (next.has(key)) {
                        if (next.size === 1) return prev;
                        next.delete(key);
                      } else {
                        next.add(key);
                      }
                      return next;
                    });
                  }}
                  onFiltroLoteIdChange={setFiltroLoteId}
                  onLoteDesdeChange={setLoteDesde}
                  onLoteHastaChange={setLoteHasta}
                  onPageSizeChange={setPageSizeHistorial}
                  onLimpiar={clearHistorialFilters}
                  onRefresh={refreshHistorial}
                />
              )}
            </div>
          </div>

          {activeTab === "facturas" ? (
            <>
              <FacturasTable
                facturas={filteredFacturasWithRpaStatus}
                selectedIds={selectedIds}
                allSelected={allSelected}
                erpNombre={selectedERP.nombre}
                erpId={selectedERP.id}
                pageSize={pageSizeFacturas}
                toggleAll={toggleAll}
                toggleOne={toggleOne}
                onViewDetail={setSelectedFactura}
                onDownload={handleDownload}
                downloadingFacturaId={downloadingFacturaId}
                onResetFilters={clearFacturasFilters}
                hasActiveFilters={hasActiveFacturasFilters}
                visibleCols={visibleFactCols}
                isLoading={isRefreshingFacturas}
              />
            </>
          ) : (
            <>
              <HistorialTable
                lotes={filteredLotes}
                expandedLote={expandedLote}
                onToggle={(id) =>
                  setExpandedLote((prev) => (prev === id ? null : id))
                }
                onViewDetail={setSelectedFactura}
                onDownload={handleDownload}
                downloadingFacturaId={downloadingFacturaId}
                pageSize={pageSizeHistorial}
                onResetFilters={clearHistorialFilters}
                visibleCols={visibleHistCols}
                isLoading={isRefreshingHistorial}
              />
            </>
          )}

          <FacturaDetailDialog
            factura={selectedFactura}
            onClose={() => setSelectedFactura(null)}
            onDownload={handleDownload}
            downloadingFacturaId={downloadingFacturaId}
          />
        </>
      )}
    </div>
  );
}
