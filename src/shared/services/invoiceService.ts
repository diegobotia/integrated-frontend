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

// ─── Service ──────────────────────────────────────────────────────────────────

export const invoiceService = {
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

  /** GET /api/v1/facturas/{numeroFactura}/descargar — Descarga el ZIP como Blob */
  async descargarZip(numeroFactura: string): Promise<Blob> {
    const url = `${API_BASE_URL}/api/v1/facturas/${numeroFactura}/descargar`;
    const token = tokenStorage.get();
    const headers = new Headers();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, { method: "GET", headers });

    if (!response.ok) {
      if (response.status === 401) tokenStorage.remove();
      throw new ApiError(response.status, `Error al descargar ZIP: ${response.status}`);
    }
    return response.blob();
  },

  /** Descarga el ZIP y dispara la descarga en el navegador automáticamente */
  async downloadZipToFile(numeroFactura: string): Promise<void> {
    const blob = await invoiceService.descargarZip(numeroFactura);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${numeroFactura}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
