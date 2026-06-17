import { apiClient, tokenStorage, ApiError } from "@/shared/services/httpClient";
import { API_BASE_URL, ENDPOINTS } from "@/shared/lib/api/config";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PagoCommand {
  referencia?: string | null;
  cod_medio_pago: string;
  id_banco?: string | null;
  valor?: number | null;
  comprobanteArchivoId?: string | null;
}

export interface EmitirFacturaCommand {
  cuentaMedicaId: string;
  nota?: string | null;
  pago: PagoCommand;
}

export interface RespuestaDian {
  valido: boolean;
  codigoEstado: string | null;
  mensajeEstado: string | null;
  descripcionEstado: string | null;
  errores: string[];
  claveDocumento: string | null;
  xmlRespuestaBase64: string | null;
}

export interface FacturaEmitidaResponse {
  xmlFirmado: string;
  attachedDocumentFirmado: string;
  respuestaDian: RespuestaDian;
}

export interface FacturaListItem {
  cufe: string;
  numeroFactura: string;
  valorTotal: number;
  estado: string;
  fechaRecibo: string;
  cuentaMedicaId: string;
  adquirenteNombre: string;
  adquirenteNumIdentificacion: string;
}

export interface EstadoCatalogo {
  id: string;
  codigo: string;
  descripcion: string;
}

export interface FacturasListParams {
  estadoCodigo?: string[];
  search?: string;
  adquirenteSearch?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface PaginatedFacturas {
  content: FacturaListItem[];
  totalPages: number;
  totalElements: number;
  pageNumber: number;
  pageSize: number;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const invoiceService = {
  /** GET /api/v1/facturas — Lista facturas con filtros y paginación */
  async listarFacturas(params: FacturasListParams = {}): Promise<PaginatedFacturas> {
    const query = new URLSearchParams();
    if (params.estadoCodigo) {
      params.estadoCodigo.forEach((codigo) => query.append("estadoCodigo", codigo));
    }
    if (params.search) query.set("search", params.search);
    if (params.adquirenteSearch) query.set("adquirenteSearch", params.adquirenteSearch);
    if (params.fechaDesde) query.set("fechaDesde", params.fechaDesde);
    if (params.fechaHasta) query.set("fechaHasta", params.fechaHasta);
    if (params.page !== undefined) query.set("page", String(params.page));
    if (params.size !== undefined) query.set("size", String(params.size));
    if (params.sort) query.set("sort", params.sort);

    const qs = query.toString();
    const url = `${ENDPOINTS.invoices.list}${qs ? `?${qs}` : ""}`;
    const response = await apiClient<any>(url);
    const data = response.data;
    const arr: FacturaListItem[] = Array.isArray(data) ? data : (data?.content ?? []);
    const totalPages = Array.isArray(data) ? 1 : (data?.page?.totalPages ?? 1);
    const totalElements = Array.isArray(data) ? arr.length : (data?.page?.totalElements ?? arr.length);
    const reqSize = params.size ?? 20;
    const reqPage = params.page ?? 0;

    return {
      content: arr,
      totalPages: Math.max(1, totalPages),
      totalElements,
      pageNumber: reqPage,
      pageSize: reqSize,
    };
  },

  /** GET /api/v1/facturas/catalogos/estados — Catálogo de estados de factura */
  async getCatalogoEstados(): Promise<EstadoCatalogo[]> {
    const { data } = await apiClient<EstadoCatalogo[]>(ENDPOINTS.invoices.catalogos.estados);
    return data;
  },

  /** POST /api/v1/facturas/emitir — Emite factura electrónica genérica */
  async emitirFactura(command: EmitirFacturaCommand): Promise<FacturaEmitidaResponse> {
    const { data } = await apiClient<FacturaEmitidaResponse>(ENDPOINTS.invoices.emitir, {
      method: "POST",
      body: JSON.stringify(command),
    });
    return data;
  },

  /** POST /api/v1/facturas/emitir/recaudo — Emite factura electrónica tipo recaudo */
  async emitirFacturaRecaudo(command: EmitirFacturaCommand): Promise<FacturaEmitidaResponse> {
    const { data } = await apiClient<FacturaEmitidaResponse>(ENDPOINTS.invoices.recaudo, {
      method: "POST",
      body: JSON.stringify(command),
    });
    return data;
  },

  /** GET /api/v1/facturas/pdf/{cufe} — Descarga el PDF como Blob */
  async descargarPdf(cufe: string): Promise<Blob> {
    const url = `${API_BASE_URL}${ENDPOINTS.invoices.pdf(cufe)}`;
    const token = tokenStorage.get();
    const headers = new Headers();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, { method: "GET", headers });

    if (!response.ok) {
      if (response.status === 401) tokenStorage.remove();
      throw new ApiError(response.status, `Error al descargar PDF: ${response.status}`);
    }
    return response.blob();
  },

  /** GET /api/v1/facturas/{cufe} — Obtiene detalles de una factura */
  async obtenerFactura(cufe: string): Promise<Record<string, unknown>> {
    const { data } = await apiClient<Record<string, unknown>>(ENDPOINTS.invoices.get(cufe));
    return data;
  },

  /** Descarga el PDF y dispara la descarga en el navegador automáticamente */
  async downloadPdfToFile(cufe: string): Promise<void> {
    const blob = await invoiceService.descargarPdf(cufe);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${cufe}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },

  /** POST /api/v1/facturacion/rips/validar — Valida RIPS a partir de un CUFE */
  async validarRips(cufe: string): Promise<unknown> {
    const { data } = await apiClient<unknown>(`${ENDPOINTS.invoices.validarRips}?cufe=${encodeURIComponent(cufe)}`, {
      method: "POST",
    });
    return data;
  },
};
