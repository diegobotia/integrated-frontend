import { ENDPOINTS, API_BASE_URL } from "@/shared/lib/api/config";
import { ApiError, apiClient, tokenStorage } from "@/shared/services/httpClient";
import type {
  BotEjecucionRequest,
  BotEjecucionResponse,
  ERP,
  FacturaRadicacion,
} from "@/features/billing/radication/types/radication.types";
import { invoiceService } from "@/shared/services/invoiceService";

const ENTIDAD_COLORS: Record<string, string> = {
  "860002503": "hsl(50, 70%, 50%)",
  "860002183": "hsl(210, 60%, 45%)",
  "800226175": "hsl(35, 80%, 50%)",
  "860011153": "hsl(145, 60%, 40%)",
};

interface SubscribeHandlers {
  onStatus?: (status: BotEjecucionResponse) => void;
  onError?: (error: unknown) => void;
  onEnd?: () => void;
}

interface ParsedSseEvent {
  event?: string;
  data?: string;
}

function parseSseBlock(block: string): ParsedSseEvent {
  const lines = block.split(/\r?\n/);
  const dataLines: string[] = [];
  let eventName: string | undefined;

  for (const line of lines) {
    if (!line || line.startsWith(":")) {
      continue;
    }

    if (line.startsWith("event:")) {
      eventName = line.slice("event:".length).trim();
      continue;
    }

    if (line.startsWith("data:")) {
      dataLines.push(line.slice("data:".length).trim());
    }
  }

  return {
    event: eventName,
    data: dataLines.length > 0 ? dataLines.join("\n") : undefined,
  };
}

function readMessageFromResponse(body: unknown, status: number): string {
  if (typeof body === "string" && body.trim().length > 0) {
    return body;
  }

  const message = (body as { message?: string } | null)?.message;
  if (message) {
    return message;
  }

  return `Request failed with status ${status}`;
}

export const radicationService = {
  async startExecution(
    payload: BotEjecucionRequest,
  ): Promise<BotEjecucionResponse> {
    const { data } = await apiClient<BotEjecucionResponse>(
      ENDPOINTS.rpa.ejecuciones,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    return data;
  },

  async getErpsForRadicacion(): Promise<ERP[]> {
    const { data } = await apiClient<Array<{ id: string; nombre: string; tipo: string }>>(
      ENDPOINTS.radicacion.erps,
    );

    return (data || []).map((item) => {
      return {
        id: item.id,
        nombre: item.nombre,
        tipo: item.tipo || "Otro",
        color: ENTIDAD_COLORS[item.id] || "hsl(0, 0%, 50%)",
      };
    });
  },

  async getFacturasForEntidad(nit: string): Promise<FacturaRadicacion[]> {
    interface BackendFacturaPendiente {
      cufe: string;
      numeroFactura: string;
      valorTotal: number;
      pacienteNombreCompleto: string;
      pacienteNumIdentificacion: string;
      pacienteTipoIdentificacion: string | null;
      cuentaMedicaId: string;
      pacienteId: string;
    }

    const { data } = await apiClient<BackendFacturaPendiente[]>(
      `${ENDPOINTS.radicacion.facturasPendientes}?nit=${nit}`,
    );

    if (!data || data.length === 0) return [];

    // Fetch details in parallel for each invoice to get the real date
    const facturasWithDetails = await Promise.all(
      data.map(async (item) => {
        try {
          const details = await invoiceService.obtenerFactura(item.cufe);
          const rawFecha = details?.fechaEmision || details?.fecha || details?.fechaCreacion || details?.createdAt || details?.fechaRecibo;
          const fecha = typeof rawFecha === "string" ? rawFecha : new Date().toISOString();
          return {
            id: item.cufe,
            erpId: nit,
            paciente: item.pacienteNombreCompleto || "Sin nombre",
            documento: item.pacienteNumIdentificacion || "",
            tipoDocumento: (item.pacienteTipoIdentificacion as "CC" | "TI" | "CE" | "PA") || "CC",
            monto: item.valorTotal || 0,
            fecha,
            cufe: item.cufe,
            cuv: "",
            numFacturaDisplay: item.numeroFactura,
            estadoCufe: "validado" as const,
            estadoCuv: "validado" as const,
            estadoRadicacion: "pendiente" as const,
            cuentaMedicaId: item.cuentaMedicaId,
            pacienteId: item.pacienteId,
          };
        } catch (error) {
          console.error(`Error fetching details for invoice ${item.cufe}:`, error);
          return {
            id: item.cufe,
            erpId: nit,
            paciente: item.pacienteNombreCompleto || "Sin nombre",
            documento: item.pacienteNumIdentificacion || "",
            tipoDocumento: (item.pacienteTipoIdentificacion as "CC" | "TI" | "CE" | "PA") || "CC",
            monto: item.valorTotal || 0,
            fecha: new Date().toISOString(),
            cufe: item.cufe,
            cuv: "",
            numFacturaDisplay: item.numeroFactura,
            estadoCufe: "validado" as const,
            estadoCuv: "validado" as const,
            estadoRadicacion: "pendiente" as const,
            cuentaMedicaId: item.cuentaMedicaId,
            pacienteId: item.pacienteId,
          };
        }
      }),
    );

    return facturasWithDetails;
  },

  async getExecution(id: string): Promise<BotEjecucionResponse> {
    const { data } = await apiClient<BotEjecucionResponse>(
      ENDPOINTS.rpa.ejecucionById(id),
      {
        method: "GET",
      },
    );

    return data;
  },

  subscribeExecutionEvents(id: string, handlers: SubscribeHandlers): () => void {
    const controller = new AbortController();
    const token = tokenStorage.get();

    if (!token) {
      handlers.onError?.(new ApiError(401, '', '', "No hay token de autenticación"));
      return () => {};
    }

    const run = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}${ENDPOINTS.rpa.eventosByEjecucionId(id)}`,
          {
            method: "GET",
            headers: {
              Accept: "text/event-stream",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.ok) {
          let body: unknown = null;
          try {
            body = await response.json();
          } catch {
            try {
              body = await response.text();
            } catch {
              body = null;
            }
          }

          if (response.status === 401) {
            tokenStorage.remove();
          }

          throw new ApiError(
            response.status,
            ENDPOINTS.rpa.eventosByEjecucionId(id),
            "GET",
            readMessageFromResponse(body, response.status),
          );
        }

        if (!response.body) {
          throw new ApiError(500, '', '', "No fue posible abrir el stream de eventos");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() ?? "";

          for (const block of blocks) {
            const parsed = parseSseBlock(block);
            if (!parsed.data) {
              continue;
            }

            if (parsed.event && parsed.event !== "status") {
              continue;
            }

            try {
              const payload = JSON.parse(parsed.data) as BotEjecucionResponse;
              handlers.onStatus?.(payload);
            } catch {
              // Ignore malformed events and keep stream alive.
            }
          }
        }

        if (!controller.signal.aborted) {
          handlers.onEnd?.();
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        handlers.onError?.(error);
      }
    };

    void run();

    return () => {
      controller.abort();
    };
  },

  async descargarPaquete(payload: { nitEntidad: string; cufes: string[] }): Promise<Blob> {
    const url = `${API_BASE_URL}${ENDPOINTS.radicacion.descargarPaquetes}`;
    const token = tokenStorage.get();
    const headers = new Headers();
    headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 401) tokenStorage.remove();
      throw new ApiError(response.status, `Error al descargar el paquete: ${response.status}`);
    }
    return response.blob();
  },

  async downloadPaqueteToFile(payload: { nitEntidad: string; cufes: string[] }): Promise<void> {
    const blob = await radicationService.descargarPaquete(payload);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paquete_${payload.nitEntidad}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
