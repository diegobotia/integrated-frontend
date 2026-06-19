"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button, Card } from "@/components/ui";
import { useWacomSdk } from "@/shared/hooks/useWacomSdk";
import { useWacomTablet } from "@/shared/hooks/useWacomTablet";
import type { SignaturePoint } from "@/shared/hooks/useWacomTablet";
import {
  Tablet,
  Trash2,
  Check,
  PenTool,
  RefreshCw,
  X,
  MousePointer2,
} from "lucide-react";

export interface SignaturePadData {
  dataUrl: string;
  points: SignaturePoint[];
}

interface WacomSignaturePadProps {
  onSave: (data: SignaturePadData) => void;
  onClear: () => void;
  value?: SignaturePadData | null;
  label?: string;
}

export function WacomSignaturePad({
  onSave,
  onClear,
  value = null,
  label = "Firma digital",
}: WacomSignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [captureStarted, setCaptureStarted] = useState(false);

  const fallbackPointsRef = useRef<SignaturePoint[]>([]);
  const isDrawingRef = useRef(false);
  const fallbackStrokeIdRef = useRef(0);

  const sdk = useWacomSdk({ useMock: false });

  const {
    status,
    statusMessage,
    isWacomAvailable,
    connect,
    disconnect,
    startCapture,
    points: wacomPoints,
  } = useWacomTablet({
    sdkReady: sdk.isLoaded,
    useMock: false,
    onSignatureCaptured: (base64, pts) => {
      onSave({ dataUrl: base64, points: pts });
    }
  });

  const isConnecting = status === "connecting";
  const isReady = status === "connected" || status === "capturing";
  const isError = status === "error";
  const useMouseMode = captureStarted && (!isWacomAvailable || isError);

  useEffect(() => {
    if (sdk.isLoaded) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [sdk.isLoaded]);

  useEffect(() => {
    if (isWacomAvailable && captureStarted) {
      const canvas = canvasRef.current;
      if (canvas) {
        startCapture(canvas);
      }
    }
  }, [isWacomAvailable, captureStarted]);

  const getPointerPos = useCallback(
    (
      e:
        | React.MouseEvent<HTMLCanvasElement>
        | React.TouchEvent<HTMLCanvasElement>,
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();

      if ("touches" in e) {
        if (e.touches.length === 0) return { x: 0, y: 0 };
        return {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
        };
      }
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    },
    [],
  );

  const startDrawingFallback = useCallback(
    (
      e:
        | React.MouseEvent<HTMLCanvasElement>
        | React.TouchEvent<HTMLCanvasElement>,
    ) => {
      if (!useMouseMode) return;
      e.preventDefault();
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      isDrawingRef.current = true;
      fallbackStrokeIdRef.current += 1;

      const pos = getPointerPos(e);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      fallbackPointsRef.current.push({
        x: Math.round(pos.x),
        y: Math.round(pos.y),
        pressure: 512,
        time: Date.now(),
        strokeId: fallbackStrokeIdRef.current,
      });
    },
    [useMouseMode, getPointerPos],
  );

  const drawFallback = useCallback(
    (
      e:
        | React.MouseEvent<HTMLCanvasElement>
        | React.TouchEvent<HTMLCanvasElement>,
    ) => {
      if (!useMouseMode || !isDrawingRef.current) return;
      e.preventDefault();
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      const pos = getPointerPos(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      fallbackPointsRef.current.push({
        x: Math.round(pos.x),
        y: Math.round(pos.y),
        pressure: 512,
        time: Date.now(),
        strokeId: fallbackStrokeIdRef.current,
      });
    },
    [useMouseMode, getPointerPos],
  );

  const stopDrawingFallback = useCallback(() => {
    isDrawingRef.current = false;
  }, []);

  const handleIniciar = () => {
    setCaptureStarted(true);
  };

  const handleLimpiar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    fallbackPointsRef.current = [];
    fallbackStrokeIdRef.current = 0;
    if (isWacomAvailable && status === "capturing") {
      startCapture(canvas);
    }
  };

  const handleConfirmar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const points = useMouseMode ? fallbackPointsRef.current : wacomPoints;
    onSave({ dataUrl, points });
  };

  const handleClear = () => {
    onClear();
    setCaptureStarted(false);
    fallbackPointsRef.current = [];
    fallbackStrokeIdRef.current = 0;
  };

  if (value) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-slate-500">
          {label}
        </span>
        <div className="w-full">
          <div className="flex gap-3 w-full">
            <div className="relative w-[640px] max-w-full rounded-lg border border-emerald-200 bg-white overflow-hidden aspect-[1.6] mx-auto flex items-center justify-center">
              <img
                src={value.dataUrl}
                alt="Vista previa de firma"
                className="h-full w-full object-contain p-2"
              />
              <div className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[0.68rem] font-medium text-white shadow-sm">
                <Check className="h-3.5 w-3.5" />
                Firma Confirmada
              </div>
            </div>
            <div className="flex flex-col justify-start gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  onClear();
                  setCaptureStarted(false);
                }}
                className="h-8 text-[0.7rem] border-slate-200 text-slate-600 hover:bg-zinc-100"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1" />
                Re-firmar
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClear}
                className="h-8 text-[0.7rem] text-red-500 border border-red-200 hover:text-red-600 hover:bg-red-50"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!captureStarted) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-slate-500">
          {label}
        </span>
        <Card className="border-slate-200 bg-slate-50/50 p-4 flex flex-col items-center gap-2">
          {isError && (
            <p className="text-[0.65rem] text-amber-600 bg-amber-50 px-2 py-1 rounded">
              {statusMessage}
            </p>
          )}
          <p className="text-xs text-slate-500 text-center leading-relaxed">
            Capture la firma del paciente usando la tableta digital
          </p>
          <Button
            size="sm"
            onClick={handleIniciar}
            className="bg-transparent hover:bg-zinc-200 text-dark border font-semibold"
          >
            <PenTool className="h-3.5 w-3.5 mr-1.5" />
            Iniciar firma digital
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      <div className="w-full">
        <div className="flex gap-3 w-full">
          <div className="relative w-[640px] max-w-full rounded-lg border border-slate-200 bg-white overflow-hidden aspect-[1.6] mx-auto">
            <canvas
              ref={canvasRef}
              width={640}
              height={400}
              className="block touch-none w-full h-full object-contain"
              onMouseDown={startDrawingFallback}
              onMouseMove={drawFallback}
              onMouseUp={stopDrawingFallback}
              onMouseLeave={stopDrawingFallback}
              onTouchStart={startDrawingFallback}
              onTouchMove={drawFallback}
              onTouchEnd={stopDrawingFallback}
            />
            {isConnecting && (
              <div className="absolute inset-0 bg-white/90 flex items-center justify-center flex-col gap-1.5">
                <Tablet className="h-6 w-6 text-indigo-400 animate-pulse" />
                <p className="text-[0.75rem] text-slate-500">
                  Conectando tableta...
                </p>
              </div>
            )}
            {isError && !captureStarted && (
              <div className="absolute inset-0 bg-white/90 flex items-center justify-center flex-col gap-1.5">
                <p className="text-[0.75rem] text-amber-600 px-2 text-center">
                  {statusMessage}
                </p>
              </div>
            )}
            {!isConnecting && !isReady && !isWacomAvailable && !isError && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                <p className="text-[0.75rem] text-slate-400">{statusMessage}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-start gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={handleLimpiar}
              className="h-8 text-[0.7rem] border-slate-200 text-slate-600 hover:bg-primary"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Limpiar
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmar}
              className="h-8 text-[0.7rem] bg-primary hover:bg-primary/80 text-white font-semibold"
            >
              <Check className="h-3.5 w-3.5 mr-1" />
              Confirmar Firma
            </Button>
          </div>
        </div>

        {isReady && (
          <p className="mt-2 text-[0.65rem] text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
            Tableta lista &mdash; firme en el dispositivo Wacom
          </p>
        )}
        {useMouseMode && (
          <p className="mt-2 text-[0.65rem] text-slate-600 bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
            <MousePointer2 className="h-3 w-3" />
            Modo simulaci&oacute;n &mdash; dibuje su firma con el mouse
          </p>
        )}
      </div>
    </div>
  );
}
