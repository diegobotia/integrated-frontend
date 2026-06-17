import { HIDEABLE_COLS } from "@/features/billing/medical-accounts/utils";

export interface AttentionsTableProps {
  attentions: MedicalAttention[];
  pageSize: number;
  onResetFilters?: () => void;
  onRefresh?: () => void | Promise<void>;
  isLoading?: boolean;
  visibleCols: Set<HideableKey>;

  /** Callback invocado tras emitir una factura exitosamente */
  onBilled?: (attentionId: string, numeroFactura: string) => void;

  serverPage?: number;
  serverPageCount?: number;
  onServerPageChange?: (page: number) => void;
}

export interface MedicalAttention {
  id: string;
  patientName: string;
  patientId: string;
  entidadName: string;
  date: string;
  diagnosis?: string;
  totalAmount: number;
  status?: string;
  codMedioPago?: number | null;
  idBanco?: string | null;
  referencia?: string | null;
  urlComprobante?: string | null;
  nota?: string | null;
  numAutorizacion?: string | null;
  autorizacionArchivoId?: string | null;
  firmaAsistenciaArchivoId?: string | null;
  consentimientoArchivoId?: string | null;
  tipoRecaudoDescripcion?: string | null;
  valorRecaudo?: number | null;
  [key: string]: any;
}

export type InvoiceProcessStep = "dian" | "minsalud" | "porRadicar";
export type StepStatus = "pending" | "processing" | "completed" | "error";
export type SortCol = "patientName" | "patientId" | "entidadName" | "date" | "totalAmount";

export interface StepDetail {
  status: StepStatus;
  elapsed: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  errorMsg?: string;
}

export interface ProcessingInvoice {
  id: string;
  attentionId: string;
  patientName: string;
  patientId: string;
  entidadName: string;
  amount: number;
  createdAt: string;
  estado: string;
  adquirenteNombre: string;
  adquirenteNumIdentificacion: string;
  steps: {
    dian: StepDetail;
    minsalud: StepDetail;
    porRadicar: StepDetail;
  };
}

export type HideableKey = typeof HIDEABLE_COLS[number]["key"];

export type TipoCedulaFilter = "all" | "CC" | "TI" | "CE" | "PA";

export interface AttentionsFiltersBarProps {
  entidad: string;
  onEntidadChange: (v: string) => void;
  cedula: string;
  onCedulaChange: (v: string) => void;
  filterTipoCedula: TipoCedulaFilter;
  onTipoCedulaChange: (v: TipoCedulaFilter) => void;
  dateFrom?: Date;
  onDateFromChange: (d: Date | undefined) => void;
  dateTo?: Date;
  onDateToChange: (d: Date | undefined) => void;
  entidadOptions: string[];
  onRefresh: () => void;
  onLimpiar: () => void;
}

export interface AttentionDetailDrawerProps {
  attention: MedicalAttention | null;
  onClose: () => void;
  allItems?: MedicalAttention[];
  onNavigate?: (item: MedicalAttention) => void;
  onBill?: (item: MedicalAttention) => void;
  onCancel?: (item: MedicalAttention) => void;
  onDownloadPdf?: (item: MedicalAttention & { numeroFactura?: string }) => void;
  downloadingId?: string | null;
}

export interface AttentionDetailContentProps {
  attention: MedicalAttention;
  onCancel?: (item: MedicalAttention) => void;
  onDownloadPdf?: (item: MedicalAttention & { numeroFactura?: string }) => void;
  downloadingId?: string | null;
}

export interface UseAttentionDetailDrawerProps {
  attention: MedicalAttention | null;
  allItems?: MedicalAttention[];
  onNavigate?: (item: MedicalAttention) => void;
}
