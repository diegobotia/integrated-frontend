import { apiClient, tokenStorage, ApiError } from "@/shared/services/httpClient";
import { API_BASE_URL, ENDPOINTS } from "@/shared/lib/api/config";

const IS_DEV = process.env.NEXT_PUBLIC_APP_MODE === "dev";

// ─── Types ────────────────────────────────────────────────────────────────────

/** Coincide con el record EmitirFacturaCommand del backend */
export interface EmitirFacturaCommand {
  atencionId: string;
}

/** Coincide con el record FacturaResponse del backend */
export interface FacturaResponse {
  numeroFactura: string;
  estado: string;
  fechaCreacion: string; // LocalDateTime serializado como ISO string
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const invoiceService = {
  /** POST /api/v1/facturas — Emite una factura electrónica para la atención indicada */
  async emitirFactura(command: EmitirFacturaCommand): Promise<FacturaResponse> {
    if (IS_DEV) {
      await new Promise((r) => setTimeout(r, 800));
      const fakeNumero = `FE-DEMO-${command.atencionId.slice(-6).toUpperCase()}`;
      return {
        numeroFactura: fakeNumero,
        estado: "EMITIDA",
        fechaCreacion: new Date().toISOString(),
      };
    }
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
      throw new ApiError(response.status, `/api/v1/facturas/${numeroFactura}/descargar`, 'GET', `Error al descargar ZIP: ${response.status}`);
    }
    return response.blob();
  },

  /** Descarga el ZIP y dispara la descarga en el navegador automáticamente */
  async downloadZipToFile(numeroFactura: string): Promise<void> {
    if (IS_DEV) {
      await new Promise((r) => setTimeout(r, 600));
      return;
    }
    const blob = await invoiceService.descargarZip(numeroFactura);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${numeroFactura}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
