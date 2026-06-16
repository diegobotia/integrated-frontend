import { HIDEABLE_COLS_FACTURAS, HIDEABLE_COLS_HISTORIAL } from "@/features/billing/radication/utils";

export type SortColHistorial = "id" | "fecha" | "montoTotal" | "facturas";
export type SortColFacturas = "id" | "paciente" | "documento" | "fecha" | "cufe" | "cuv";

export interface HistorialTableProps {
    lotes: LoteHistorial[];
    expandedLote: string | null;
    onToggle: (id: string) => void;
    onViewDetail: (f: FacturaLote) => void;
    onDownload?: (f: FacturaLote) => void;
    downloadingFacturaId?: string | null;
    onResetFilters?: () => void;
    pageSize: number;
    visibleCols: Set<HideableKeyHistorial>;
    isLoading?: boolean;
}

export interface Servicio {
    codigo: string;
    descripcion: string;
    cantidad: number;
    valor: number;
}

export interface FacturaLote {
    id: string;
    paciente: string;
    documento: string;
    tipoDocumento: "CC" | "TI" | "CE" | "PA";
    monto: number;
    fechaAtencion: string;
    entidad: string;
    codigoAutorizacion: string;
    numeroCups: number;
    cufe: string;
    cuv: string;
    codigoIPS: string;
    diagnostico: string;
    servicios: Servicio[];
}

export interface LoteHistorial {
    id: string;
    fecha: string;
    montoTotal: number;
    estado: "radicado";
    facturas: FacturaLote[];
}

export type TipoCedulaFilter = "all" | "CC" | "TI" | "CE" | "PA";
export type EstadoFilter = "all" | "validado" | "pendiente" | "error";

export interface FacturasFilters {
    dateFrom?: Date;
    dateTo?: Date;
    montoMin: string;
    montoMax: string;
    filtroCufe: EstadoFilter;
    filtroCuv: EstadoFilter;
    documento: string;
    tipoDocumento: TipoCedulaFilter;
    idFactura: string;
}

export interface PortalConfig {
    url: string;
    user: string;
    password: string;
}

export type HideableKeyHistorial = typeof HIDEABLE_COLS_HISTORIAL[number]["key"];
export type HideableKeyFacturas = typeof HIDEABLE_COLS_FACTURAS[number]["key"];

export interface HistorialFiltersBarProps {
    filtroLoteId: string;
    filtroLoteIdTag: string;
    loteDesde?: Date;
    loteHasta?: Date;
    pageSize: number;
    visibleCols: Set<HideableKeyHistorial>;
    onToggleCol: (key: HideableKeyHistorial) => void;
    onFiltroLoteIdChange: (v: string) => void;
    onLoteDesdeChange: (d: Date | undefined) => void;
    onLoteHastaChange: (d: Date | undefined) => void;
    onPageSizeChange: (n: number) => void;
    onLimpiar: () => void;
    onRefresh: () => void;
}

export interface FacturasFiltersBarProps {
    dateFrom?: Date;
    dateTo?: Date;
    tipoCedula: TipoCedulaFilter;
    cedula: string;
    idFactura: string;
    filtroCufe: EstadoFilter;
    filtroCuv: EstadoFilter;
    pageSize: number;
    filterChips?: { label: string; onRemove: () => void }[];
    visibleCols: Set<HideableKeyFacturas>;
    onToggleCol: (key: HideableKeyFacturas) => void;
    onDateFromChange: (d: Date | undefined) => void;
    onDateToChange: (d: Date | undefined) => void;
    onTipoCedulaChange: (v: TipoCedulaFilter) => void;
    onCedulaChange: (v: string) => void;
    onIdFacturaChange: (v: string) => void;
    onFiltroCufeChange: (v: EstadoFilter) => void;
    onFiltroCuvChange: (v: EstadoFilter) => void;
    onPageSizeChange: (n: number) => void;
    onLimpiar: () => void;
    onRefresh: () => void;
}

export interface FacturasTableProps {
  facturas: FacturaRadicacion[];
  selectedIds: Set<string>;
  allSelected: boolean;
  erpNombre: string;
  erpId: string;
  pageSize: number;
  toggleAll: () => void;
  toggleOne: (id: string) => void;
  onViewDetail: (f: FacturaLote) => void;
    onDownload?: (f: FacturaRadicacion) => void;
    downloadingFacturaId?: string | null;
  onResetFilters?: () => void;
    hasActiveFilters?: boolean;
  visibleCols: Set<HideableKeyFacturas>;
  isLoading?: boolean;
}

export interface ERP {
  id: string;
  nombre: string;
  tipo: string;
  color: string;
}

export interface FacturaRadicacion {
  id: string;
  erpId: string;
  paciente: string;
  documento: string;
  tipoDocumento: "CC" | "TI" | "CE" | "PA";
  monto: number;
  fecha: string;
  cufe: string;
  cuv: string;
  numFacturaDisplay: string;
  estadoCufe: "validado" | "pendiente" | "error";
  estadoCuv: "validado" | "pendiente" | "error";
  estadoRadicacion: "pendiente" | "radicada";
  estadoRpa?: BotEjecucionEstado;
  cuentaMedicaId?: string;
  pacienteId?: string;
}

export type BotEjecucionEstado =
  | "PENDING"
  | "RUNNING"
  | "WAITING_CAPTCHA"
  | "CAPTCHA_SOLVED"
  | "COMPLETED_WITH_STOP_FLAG"
  | "COMPLETED"
  | "VALIDATION_FAILED"
  | "FAILED";

export interface BotEjecucionRequest {
  nitEntidad: string;
  cufes: string[];
}

export interface BotEjecucionResponse {
  id: string;
  estado: BotEjecucionEstado;
  nitEntidad: string;
  fechaInicio: string;
  fechaFin: string | null;
  actaRadicacion: string | null;
  detalleError: string | null;
}

export type EstadoBadgeVariant = "success" | "pending" | "danger";

export interface EstadoBadgeCfg {
    variant: EstadoBadgeVariant;
    icon: React.ReactElement;
    label: string;
}

export interface FacturaDetailDrawerProps {
  factura: FacturaLote | null;
  onClose: () => void;
}

export interface FacturaDetailDialogProps {
    factura: FacturaLote | null;
    onClose: () => void;
  onDownload?: (f: FacturaLote) => void;
  downloadingFacturaId?: string | null;
}

export interface FacturaDetailContentProps {
  factura: FacturaLote;
}

export interface ERPStat {
    erp: ERP;
    count: number;
    total: number;
}

export interface ERPGridProps {
    erpStats: ERPStat[];
    onSelect: (erp: ERP) => void;
}

export interface PortalConfigDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    erpNombre: string;
    config: PortalConfig;
    onUpdateField: (field: keyof PortalConfig, value: string) => void;
    onSave: () => void;
}