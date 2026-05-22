import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/shared/services/httpClient";
import { getEntidadCodigoByErpId } from "@/features/billing/radication/service/rpaEntityCode";
import type {
  BotEjecucionEstado,
  BotEjecucionResponse,
} from "@/features/billing/radication/types/radication.types";
import { radicationService } from "@/shared/services/radicationService";

const TERMINAL_STATES = new Set<BotEjecucionEstado>([
  "COMPLETED",
  "COMPLETED_WITH_STOP_FLAG",
  "VALIDATION_FAILED",
  "FAILED",
]);

function isTerminalState(status?: BotEjecucionEstado): boolean {
  return !!status && TERMINAL_STATES.has(status);
}

function normalizeErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) {
      return "Solicitud inválida para iniciar la radicación.";
    }

    if (error.status === 401) {
      return "Sesión expirada. Inicia sesión nuevamente.";
    }

    if (error.status === 403) {
      return "No tienes permisos para ejecutar la radicación.";
    }

    return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "No fue posible procesar la ejecución del bot.";
}

export interface StartRpaExecutionParams {
  erpId: string;
  facturaIds: string[];
}

export interface UseRpaExecutionResult {
  execution: BotEjecucionResponse | null;
  executionId: string | null;
  trackedFacturaIds: string[];
  statusByFacturaId: Record<string, BotEjecucionEstado>;
  startExecution: (params: StartRpaExecutionParams) => Promise<void>;
  resetExecution: () => void;
  isStarting: boolean;
  isStreaming: boolean;
  isPolling: boolean;
  isRunning: boolean;
  isWaitingCaptcha: boolean;
  isTerminal: boolean;
  errorMessage: string | null;
}

export function useRpaExecution(pollingIntervalMs = 4000): UseRpaExecutionResult {
  const [execution, setExecution] = useState<BotEjecucionResponse | null>(null);
  const [trackedFacturaIds, setTrackedFacturaIds] = useState<string[]>([]);
  const [isStarting, setIsStarting] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const latestExecutionRef = useRef<BotEjecucionResponse | null>(null);
  const unsubscribeStreamRef = useRef<(() => void) | null>(null);
  const pollingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestExecutionRef.current = execution;
  }, [execution]);

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current !== null) {
      window.clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const stopStreaming = useCallback(() => {
    if (unsubscribeStreamRef.current) {
      unsubscribeStreamRef.current();
      unsubscribeStreamRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const resetExecution = useCallback(() => {
    stopStreaming();
    stopPolling();
    setExecution(null);
    setTrackedFacturaIds([]);
    setErrorMessage(null);
    setIsStarting(false);
  }, [stopPolling, stopStreaming]);

  const updateExecution = useCallback((next: BotEjecucionResponse) => {
    setExecution(next);
  }, []);

  const startPolling = useCallback(
    (executionId: string) => {
      stopPolling();
      setIsPolling(true);

      const poll = async () => {
        try {
          const next = await radicationService.getExecution(executionId);
          updateExecution(next);

          if (isTerminalState(next.estado)) {
            stopPolling();
          }
        } catch (error) {
          setErrorMessage(normalizeErrorMessage(error));
        }
      };

      void poll();

      pollingTimerRef.current = window.setInterval(() => {
        void poll();
      }, pollingIntervalMs);
    },
    [pollingIntervalMs, stopPolling, updateExecution],
  );

  const startStreaming = useCallback(
    (executionId: string) => {
      stopStreaming();
      setIsStreaming(true);

      unsubscribeStreamRef.current = radicationService.subscribeExecutionEvents(
        executionId,
        {
          onStatus: (next) => {
            updateExecution(next);
            if (isTerminalState(next.estado)) {
              stopPolling();
            }
          },
          onError: (error) => {
            setIsStreaming(false);
            setErrorMessage(normalizeErrorMessage(error));

            const latestStatus = latestExecutionRef.current?.estado;
            if (!isTerminalState(latestStatus)) {
              startPolling(executionId);
            }
          },
          onEnd: () => {
            setIsStreaming(false);

            const latestStatus = latestExecutionRef.current?.estado;
            if (!isTerminalState(latestStatus)) {
              startPolling(executionId);
            }
          },
        },
      );
    },
    [startPolling, stopPolling, stopStreaming, updateExecution],
  );

  const startExecution = useCallback(
    async ({ erpId, facturaIds }: StartRpaExecutionParams) => {
      const trimmedFacturas = facturaIds
        .map((facturaId) => facturaId.trim())
        .filter(Boolean);

      if (trimmedFacturas.length === 0) {
        throw new Error("Debes seleccionar al menos una factura.");
      }

      const entidadCodigo = getEntidadCodigoByErpId(erpId);
      if (!entidadCodigo) {
        throw new Error("Esta entidad aún no está habilitada para radicación RPA.");
      }

      setIsStarting(true);
      setErrorMessage(null);
      stopStreaming();
      stopPolling();

      try {
        const next = await radicationService.startExecution({
          entidadCodigo,
          facturas: trimmedFacturas,
        });

        setTrackedFacturaIds(trimmedFacturas);
        updateExecution(next);
        startStreaming(next.id);
      } catch (error) {
        const message = normalizeErrorMessage(error);
        setErrorMessage(message);
        throw new Error(message);
      } finally {
        setIsStarting(false);
      }
    },
    [startStreaming, stopPolling, stopStreaming, updateExecution],
  );

  useEffect(() => {
    return () => {
      stopStreaming();
      stopPolling();
    };
  }, [stopPolling, stopStreaming]);

  const statusByFacturaId = useMemo(() => {
    if (!execution) {
      return {};
    }

    return trackedFacturaIds.reduce<Record<string, BotEjecucionEstado>>(
      (acc, facturaId) => {
        acc[facturaId] = execution.estado;
        return acc;
      },
      {},
    );
  }, [execution, trackedFacturaIds]);

  const executionId = execution?.id ?? null;
  const isTerminal = isTerminalState(execution?.estado);
  const isWaitingCaptcha = execution?.estado === "WAITING_CAPTCHA";
  const isRunning = !!execution && !isTerminal;

  return {
    execution,
    executionId,
    trackedFacturaIds,
    statusByFacturaId,
    startExecution,
    resetExecution,
    isStarting,
    isStreaming,
    isPolling,
    isRunning,
    isWaitingCaptcha,
    isTerminal,
    errorMessage,
  };
}
