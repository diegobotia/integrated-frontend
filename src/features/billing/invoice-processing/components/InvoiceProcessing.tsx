"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ProcessingInvoice } from "@/features/billing/medical-accounts/types/attentions.types";
import { HIDEABLE_COLS } from "@/features/billing/invoice-processing/utils/constants";
import { overallStatus } from "@/features/billing/invoice-processing/utils";
import { ProcessingFiltersBar } from "@/features/billing/invoice-processing/components/ProcessingFiltersBar";
import { ProcessingTable } from "@/features/billing/invoice-processing/components/ProcessingTable";
import { ProcessingDetailDialog } from "@/features/billing/invoice-processing/components/ProcessingDetailDialog";
import type { HideableKey, TipoCedulaFilter } from "@/features/billing/invoice-processing/types/invoice.types";
import { cn } from "@/shared/lib/utils";
import { invoiceService } from "@/shared/services/invoiceService";

type ActiveTab = "proceso" | "historial";

interface InvoiceProcessingClassicViewProps {
  invoices: ProcessingInvoice[];
  isLoading?: boolean;
  onRefresh?: () => void | Promise<void>;
}

function normalizeDoc(doc: string) {
  return doc.replace(/\s+/g, "").toUpperCase();
}

export function InvoiceProcessingClassicView({
  invoices,
  isLoading,
  onRefresh,
}: InvoiceProcessingClassicViewProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("proceso");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<ProcessingInvoice | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [cancellingInvoiceId, setCancellingInvoiceId] = useState<string | null>(null);

  const [invoiceId, setInvoiceId] = useState("");
  const [cedula, setCedula] = useState("");
  const [filterTipoCedula, setFilterTipoCedula] = useState<TipoCedulaFilter>("all");
  const [filterEntidad, setFilterEntidad] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [pageSize, setPageSize] = useState(10);

  const [visibleCols, setVisibleCols] = useState<Set<HideableKey>>(
    () => new Set(HIDEABLE_COLS.map((c) => c.key as HideableKey))
  );

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const searchQuery = (invoiceId || cedula || "").trim();
      if (searchQuery) {
        const qLower = searchQuery.toLowerCase();
        const qDoc = normalizeDoc(searchQuery).replace(/^[A-Z]+-?/, "");
        const invoiceMatch = inv.id.toLowerCase().includes(qLower);
        const patientMatch = inv.patientName.toLowerCase().includes(qLower);
        const doc = normalizeDoc(inv.patientId).replace(/^[A-Z]+-?/, "");
        const documentMatch = doc.includes(qDoc);
        if (!invoiceMatch && !patientMatch && !documentMatch) return false;
      }

      if (filterTipoCedula !== "all") {
        const doc = normalizeDoc(inv.patientId);
        if (!doc.startsWith(`${filterTipoCedula}-`) && !doc.startsWith(filterTipoCedula)) return false;
      }

      if (filterEntidad !== "all" && inv.entidadName !== filterEntidad) return false;
      if (filterStatus !== "all" && overallStatus(inv) !== filterStatus) return false;

      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (new Date(inv.createdAt) < from) return false;
      }

      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (new Date(inv.createdAt) > to) return false;
      }

      return true;
    });
  }, [invoices, invoiceId, cedula, filterTipoCedula, filterEntidad, filterStatus, dateFrom, dateTo]);

  const inProcessInvoices = useMemo(
    () => filteredInvoices.filter((inv) => overallStatus(inv) !== "completed"),
    [filteredInvoices]
  );

  const historyInvoices = useMemo(
    () => filteredInvoices.filter((inv) => overallStatus(inv) === "completed"),
    [filteredInvoices]
  );

  const scopedInvoices = activeTab === "proceso" ? inProcessInvoices : historyInvoices;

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
    setCedula("");
    setFilterTipoCedula("all");
    setFilterEntidad("all");
    setFilterStatus("all");
    setDateFrom(undefined);
    setDateTo(undefined);
    setExpandedId(null);
  };

  const handleRetry = (invoiceNumber: string, stepLabel: string) => {
    toast.info(`Reintentando ${stepLabel} para ${invoiceNumber}...`);
  };

  const handleRefresh = async () => {
    await onRefresh?.();
  };

  const handleDownload = async (invoice: ProcessingInvoice) => {
    setDownloadingInvoiceId(invoice.id);
    try {
      await invoiceService.downloadZipToFile(invoice.id);
      toast.success(`ZIP descargado: ${invoice.id}`);
    } catch (err: any) {
      toast.error("Error al descargar el ZIP", { description: err?.message ?? "Intente nuevamente" });
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleCancelDian = async (invoice: ProcessingInvoice) => {
    setCancellingInvoiceId(invoice.id);
    try {
      // Demo-only feedback until backend endpoint is connected.
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success(`Factura ${invoice.id} cancelada ante la DIAN`, {
        description: `Paciente: ${invoice.patientName}`,
      });
    } finally {
      setCancellingInvoiceId(null);
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setExpandedId(null);
    setSelectedInvoice(null);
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
              <span className={cn(
                "ml-1 rounded-full px-1.5 py-0.5 text-[0.625rem]",
                activeTab === "proceso"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-background text-muted-foreground"
              )}>{inProcessInvoices.length}</span>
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
              <span className={cn(
                "ml-1 rounded-full px-1.5 py-0.5 text-[0.625rem]",
                activeTab === "historial"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-background text-muted-foreground"
              )}>{historyInvoices.length}</span>
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <ProcessingFiltersBar
              invoiceId={invoiceId}
              onInvoiceIdChange={setInvoiceId}
              cedula={cedula}
              onCedulaChange={setCedula}
              filterTipoCedula={filterTipoCedula}
              onTipoCedulaChange={setFilterTipoCedula}
              filterEntidad={filterEntidad}
              onFilterEntidadChange={setFilterEntidad}
              filterStatus={filterStatus}
              onFilterStatusChange={setFilterStatus}
              dateFrom={dateFrom}
              onDateFromChange={setDateFrom}
              dateTo={dateTo}
              onDateToChange={setDateTo}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              visibleCols={visibleCols}
              onToggleCol={handleToggleCol}
              onRefresh={handleRefresh}
              onLimpiar={handleClearFilters}
              filteredCount={filteredInvoices.length}
              totalCount={invoices.length}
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
        historyMode={activeTab === "historial"}
        downloadingInvoiceId={downloadingInvoiceId}
        cancellingInvoiceId={cancellingInvoiceId}
        onResetFilters={handleClearFilters}
        pageSize={pageSize}
        visibleCols={visibleCols}
        isLoading={isLoading}
      />

      <ProcessingDetailDialog
        invoice={selectedInvoice}
        open={!!selectedInvoice}
        showHistoryActions={activeTab === "historial"}
        onDownloadPdf={handleDownload}
        onCancelDian={handleCancelDian}
        downloadingInvoiceId={downloadingInvoiceId}
        cancellingInvoiceId={cancellingInvoiceId}
        onOpenChange={(open) => {
          if (!open) setSelectedInvoice(null);
        }}
      />
    </div>
  );
}
