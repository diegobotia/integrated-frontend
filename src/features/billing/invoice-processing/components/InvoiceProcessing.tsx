"use client";

import { useMemo, useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ProcessingInvoice } from "@/features/billing/medical-accounts/types/attentions.types";
import { HIDEABLE_COLS } from "@/features/billing/invoice-processing/utils/constants";
import { ProcessingFiltersBar } from "@/features/billing/invoice-processing/components/ProcessingFiltersBar";
import { ProcessingTable } from "@/features/billing/invoice-processing/components/ProcessingTable";
import { ProcessingDetailDialog } from "@/features/billing/invoice-processing/components/ProcessingDetailDialog";
import type { HideableKey } from "@/features/billing/invoice-processing/types/invoice.types";
import { cn } from "@/shared/lib/utils";
import { invoiceService } from "@/shared/services/invoiceService";
import { facturaListItemToProcessingInvoice } from "@/features/billing/invoice-processing/utils/mapper";

type ActiveTab = "proceso" | "historial";

export function InvoiceProcessingClassicView() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<ActiveTab>("proceso");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<ProcessingInvoice | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [cancellingInvoiceId, setCancellingInvoiceId] = useState<string | null>(null);
  const [validatingMinsaludId, setValidatingMinsaludId] = useState<string | null>(null);

  const handleValidateMinsalud = async (invoice: ProcessingInvoice) => {
    setValidatingMinsaludId(invoice.id);
    const toastId = toast.loading(`Validando RIPS en MinSalud para factura ${invoice.attentionId}...`);
    try {
      await invoiceService.validarRips(invoice.id);
      toast.success(`Validación MinSalud exitosa para factura ${invoice.attentionId}`, { id: toastId });
      await queryClient.invalidateQueries({ queryKey: ["invoices"] });
      if (selectedInvoice && selectedInvoice.id === invoice.id) {
        setSelectedInvoice(null);
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Intente nuevamente";
      toast.error(`Error al validar en MinSalud: ${errMsg}`, { id: toastId });
    } finally {
      setValidatingMinsaludId(null);
    }
  };

  const [invoiceId, setInvoiceId] = useState("");
  const [adquirenteSearch, setAdquirenteSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);

  const [visibleCols, setVisibleCols] = useState<Set<HideableKey>>(
    () => new Set(HIDEABLE_COLS.map((c) => c.key as HideableKey))
  );

  const { data: catalogo = [] } = useQuery({
    queryKey: ["catalogoEstados"],
    queryFn: invoiceService.getCatalogoEstados,
    staleTime: 5 * 60 * 1000,
  });

  const estadoOptions = useMemo(
    () => catalogo.map((e) => ({ value: e.codigo, label: e.descripcion })),
    [catalogo]
  );

  const buildParams = useCallback(() => {
    const params: Record<string, unknown> = {};
    if (filterStatus !== "all") {
      params.estadoCodigo = [filterStatus];
    } else if (activeTab === "proceso") {
      params.estadoCodigo = ["FACTURADA", "VALIDADA_MINSALUD"];
    } else {
      params.estadoCodigo = ["POR_RADICAR", "RADICADA", "ANULADA"];
    }
    const search = (invoiceId || "").trim();
    if (search) params.search = search;
    const adq = (adquirenteSearch || "").trim();
    if (adq) params.adquirenteSearch = adq;
    if (dateFrom) params.fechaDesde = dateFrom.toISOString().substring(0, 10);
    if (dateTo) params.fechaHasta = dateTo.toISOString().substring(0, 10);
    params.page = page;
    params.size = pageSize;
    params.sort = "fechaRecibo,desc";
    return params;
  }, [filterStatus, activeTab, invoiceId, adquirenteSearch, dateFrom, dateTo, page, pageSize]);

  const { data: invoicesData, isLoading, isFetching } = useQuery({
    queryKey: ["invoices", buildParams()],
    queryFn: () => invoiceService.listarFacturas(buildParams() as Parameters<typeof invoiceService.listarFacturas>[0]),
    select: (data) => ({
      invoices: data.content.map(facturaListItemToProcessingInvoice),
      totalPages: data.totalPages,
    }),
  });

  const invoices = invoicesData?.invoices ?? [];
  const totalPages = invoicesData?.totalPages ?? 0;

  const inProcessInvoices = useMemo(
    () => invoices.filter((inv) => inv.estado === "FACTURADA" || inv.estado === "VALIDADA_MINSALUD"),
    [invoices]
  );

  const historyInvoices = useMemo(
    () => invoices.filter((inv) => inv.estado === "POR_RADICAR" || inv.estado === "RADICADA" || inv.estado === "ANULADA"),
    [invoices]
  );

  const scopedInvoices = activeTab === "proceso" ? inProcessInvoices : historyInvoices;

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleFilterChange = useCallback((setter: (v: any) => void, value: any) => {
    setter(value);
    setPage(0);
  }, []);

  const handleToggleCol = (key: HideableKey) => {
    setVisibleCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size === 1) return prev;
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleClearFilters = () => {
    setInvoiceId("");
    setAdquirenteSearch("");
    setFilterStatus("all");
    setDateFrom(undefined);
    setDateTo(undefined);
    setPage(0);
    setExpandedId(null);
  };

  const handleRetry = (invoiceNumber: string, stepLabel: string) => {
    toast.info(`Reintentando ${stepLabel} para ${invoiceNumber}...`);
  };

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["invoices"] });
  };

  const handleDownload = async (invoice: ProcessingInvoice) => {
    setDownloadingInvoiceId(invoice.id);
    try {
      await invoiceService.downloadPdfToFile(invoice.id);
      toast.success(`PDF descargado: ${invoice.attentionId}`);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Intente nuevamente.";
      toast.error("Error al descargar el PDF", { description: errMsg });
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleCancelDian = async (invoice: ProcessingInvoice) => {
    setCancellingInvoiceId(invoice.id);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success(`Factura ${invoice.attentionId} cancelada ante la DIAN`);
    } finally {
      setCancellingInvoiceId(null);
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setFilterStatus("all");
    setPage(0);
    setExpandedId(null);
    setSelectedInvoice(null);
    setAdquirenteSearch("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="rounded-xl border border-border/40 bg-card p-2 shadow-sm overflow-visible">
        <div className="flex flex-wrap items-start gap-2">
          <div className="inline-flex items-center rounded-md bg-muted p-0.5 shrink-0">
            <button
              onClick={() => handleTabChange("proceso")}
              className={cn(
                "rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap",
                activeTab === "proceso"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              Facturas en Proceso
            </button>
            <button
              onClick={() => handleTabChange("historial")}
              className={cn(
                "rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap",
                activeTab === "historial"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              Historial
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <ProcessingFiltersBar
              invoiceId={invoiceId}
              onInvoiceIdChange={(v) => handleFilterChange(setInvoiceId, v)}
              adquirenteSearch={adquirenteSearch}
              onAdquirenteSearchChange={(v) => handleFilterChange(setAdquirenteSearch, v)}
              filterStatus={filterStatus}
              onFilterStatusChange={(v) => handleFilterChange(setFilterStatus, v)}
              estadoOptions={estadoOptions}
              dateFrom={dateFrom}
              onDateFromChange={(d) => handleFilterChange(setDateFrom, d)}
              dateTo={dateTo}
              onDateToChange={(d) => handleFilterChange(setDateTo, d)}
              pageSize={pageSize}
              onPageSizeChange={(n) => handleFilterChange(setPageSize, n)}
              visibleCols={visibleCols}
              onToggleCol={handleToggleCol}
              onRefresh={handleRefresh}
              onLimpiar={handleClearFilters}
            />
          </div>
        </div>
      </div>

      <ProcessingTable
        invoices={scopedInvoices}
        expandedId={expandedId}
        onToggle={(id) => setExpandedId((prev) => (prev === id ? null : id))}
        onRetry={handleRetry}
        onViewDetail={(invoice) => setSelectedInvoice(invoice)}
        onDownloadPdf={handleDownload}
        onCancelDian={handleCancelDian}
        onValidateMinsalud={handleValidateMinsalud}
        validatingMinsaludId={validatingMinsaludId}
        historyMode={activeTab === "historial"}
        downloadingInvoiceId={downloadingInvoiceId}
        cancellingInvoiceId={cancellingInvoiceId}
        onResetFilters={handleClearFilters}
        pageSize={pageSize}
        visibleCols={visibleCols}
        isLoading={isLoading || isFetching}
        serverPage={page}
        serverPageCount={totalPages}
        onServerPageChange={handlePageChange}
      />

      <ProcessingDetailDialog
        invoice={selectedInvoice}
        open={!!selectedInvoice}
        showHistoryActions={activeTab === "historial"}
        onDownloadPdf={handleDownload}
        onCancelDian={handleCancelDian}
        onValidateMinsalud={handleValidateMinsalud}
        validatingMinsaludId={validatingMinsaludId}
        downloadingInvoiceId={downloadingInvoiceId}
        cancellingInvoiceId={cancellingInvoiceId}
        onOpenChange={(open) => {
          if (!open) setSelectedInvoice(null);
        }}
      />
    </div>
  );
}
