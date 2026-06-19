import { ENDPOINTS, API_BASE_URL } from "@/shared/lib/api/config";
import { ApiError, apiClient, tokenStorage } from "@/shared/services/httpClient";
import type {
  BotEjecucionRequest,
  BotEjecucionResponse,
} from "@/features/billing/radication/types/radication.types";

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
};
