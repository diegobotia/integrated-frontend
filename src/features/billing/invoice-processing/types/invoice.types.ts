import { CSSProperties } from "react";
import { ProcessingInvoice, StepDetail } from "@/features/billing/medical-accounts/types/attentions.types";
import { HIDEABLE_COLS, STEP_CONFIG } from "@/features/billing/invoice-processing/utils/constants";

export interface StepCardProps {
  step: (typeof STEP_CONFIG)[number];
  detail: StepDetail;
  onRetry: () => void;
  style?: CSSProperties;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export type StepKey = (typeof STEP_CONFIG)[number]["key"];

export type OverallStatus = "completed" | "error" | "processing" | "pending";
export type SortCol = "createdAt" | "flujo";

export type StatusCfg = {
  ringClass: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
  label: string;
};

export type HideableKey = typeof HIDEABLE_COLS[number]["key"];

export interface ProcessingTableProps {
  invoices: ProcessingInvoice[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onRetry: (invoiceId: string, stepLabel: string) => void;
  onViewDetail: (invoice: ProcessingInvoice) => void;
  onDownloadPdf?: (invoice: ProcessingInvoice) => void;
  onCancelDian?: (invoice: ProcessingInvoice) => void;
  onValidateMinsalud?: (invoice: ProcessingInvoice) => void;
  validatingMinsaludId?: string | null;
  historyMode?: boolean;
  downloadingInvoiceId?: string | null;
  cancellingInvoiceId?: string | null;
  onResetFilters?: () => void;
  pageSize: number;
  visibleCols: Set<HideableKey>;
  isLoading?: boolean;
  serverPage?: number;
  serverPageCount?: number;
  onServerPageChange?: (page: number) => void;
}

export type TipoCedulaFilter = "all" | "CC" | "TI" | "CE" | "PA";

export interface ProcessingFiltersBarProps {
  invoiceId: string;
  onInvoiceIdChange: (v: string) => void;
  adquirenteSearch: string;
  onAdquirenteSearchChange: (v: string) => void;
  filterStatus: string;
  onFilterStatusChange: (v: string) => void;
  estadoOptions: { value: string; label: string }[];
  dateFrom?: Date;
  onDateFromChange: (d: Date | undefined) => void;
  dateTo?: Date;
  onDateToChange: (d: Date | undefined) => void;
  pageSize: number;
  onPageSizeChange: (n: number) => void;
  visibleCols: Set<HideableKey>;
  onToggleCol: (key: HideableKey) => void;
  onRefresh: () => void;
  onLimpiar: () => void;
}

export interface ProcessingDetailDrawerProps {
  invoice: ProcessingInvoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allItems?: ProcessingInvoice[];
  onNavigate?: (item: ProcessingInvoice) => void;
}

export interface ProcessingDetailDialogProps {
  invoice: ProcessingInvoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showHistoryActions?: boolean;
  onDownloadPdf?: (invoice: ProcessingInvoice) => void;
  onCancelDian?: (invoice: ProcessingInvoice) => void;
  onValidateMinsalud?: (invoice: ProcessingInvoice) => void;
  validatingMinsaludId?: string | null;
  downloadingInvoiceId?: string | null;
  cancellingInvoiceId?: string | null;
}

export type DialogTab = "detalle" | "flujo";

export interface ProcessingDetailContentProps {
  invoice: ProcessingInvoice;
  hidePipeline?: boolean;
}

export interface PipelineZigzagProps {
  inv: ProcessingInvoice;
  onRetry: (stepLabel: string) => void;
}

export interface MiniPipelineProps {
  inv: ProcessingInvoice;
}

export interface FiltersState {
  invoiceId: string;
  status: string;
  dateFrom?: Date;
  dateTo?: Date;
}