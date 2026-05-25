import { apiClient, tokenStorage, ApiError } from "@/shared/services/httpClient";
import { API_BASE_URL, ENDPOINTS } from "@/shared/lib/api/config";

// ─── Types ────────────────────────────────────────────────────────────────────

/** Coincide con la estructura que espera el backend */
export interface EmitirFacturaCommand {
  cuentaMedicaId: string;
  pago: {
    cod_medio_pago: string | number;
    id_banco: string | null;
    referencia: string | null;
    valor: number | null;
    url_comprobante: string | null;
  };
  nota: string;
}

/** Coincide con el record FacturaResponse del backend */
export interface FacturaResponse {
  numeroFactura: string;
  estado: string;
  fechaCreacion: string; // LocalDateTime serializado como ISO string
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const invoiceService = {
  /** POST /api/v1/facturas — Emite una factura electrónica para la cuenta médica indicada */
  async emitirFactura(command: EmitirFacturaCommand): Promise<FacturaResponse> {
    const { data } = await apiClient<FacturaResponse>(ENDPOINTS.invoices.emitir, {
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
