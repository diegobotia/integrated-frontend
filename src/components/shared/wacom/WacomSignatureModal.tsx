'use client'

import React, { useRef, useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Badge,
  Switch,
  Label,
} from '@/components/ui'
import { useWacomSdk } from '@/shared/hooks/useWacomSdk'
import { useWacomTablet, SignaturePoint } from '@/shared/hooks/useWacomTablet'
import { Monitor, Tablet, PenTool, Trash2, Check, X, RefreshCw, Sparkles } from 'lucide-react'

interface WacomSignatureModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (signatureDataUrl: string, points: SignaturePoint[]) => void
  title?: string
  defaultUseMock?: boolean
}

export function WacomSignatureModal({
  isOpen,
  onClose,
  onSave,
  title = 'Captura de Firma Digital',
  defaultUseMock = false,
}: WacomSignatureModalProps) {
  // Flag de modo simulado/real controlado desde la UI del Modal
  const [useMock, setUseMock] = useState(defaultUseMock)
  
  // Carga del SDK de Wacom
  const sdk = useWacomSdk({ useMock })
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  
  // Control de firma manual (Fallback con Mouse/Touch)
  const [useFallback, setUseFallback] = useState(false)
  const isDrawingFallback = useRef(false)
  
  // Almacén local de coordenadas para cuando usamos el fallback de mouse/táctil
  const fallbackPointsRef = useRef<SignaturePoint[]>([])
  const fallbackStrokeIdRef = useRef<number>(0)

  // Integración con el Custom Hook de la Tableta
  const { 
    status, 
    statusMessage, 
    isWacomAvailable, 
    connect, 
    disconnect, 
    startCapture, 
    simulateSignature,
    points: wacomPoints
  } = useWacomTablet({
    sdkReady: sdk.isLoaded,
    useMock,
    onSignatureCaptured: (base64, pts) => {
      onSave(base64, pts)
      onClose()
    }
  })

  // Conectar a la tableta cuando se abre el modal, cambia el SDK o cambia el modo mock
  useEffect(() => {
    if (isOpen && sdk.isLoaded) {
      connect()
    }
    return () => {
      disconnect()
    }
  }, [isOpen, sdk.isLoaded, useMock])

  // Activar fallback automáticamente si no hay tableta disponible y no estamos simulando
  useEffect(() => {
    if (status === 'error' || (!isWacomAvailable && !useMock && status !== 'connecting')) {
      setUseFallback(true)
    } else {
      setUseFallback(false)
    }
  }, [status, isWacomAvailable, useMock])

  // Limpiar lienzo del canvas y reiniciar arrays de puntos
  const handleClear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Dibujar una línea guía sutil y elegante de firma
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 1.5
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(35, canvas.height - 45)
      ctx.lineTo(canvas.width - 35, canvas.height - 45)
      ctx.stroke()
      ctx.setLineDash([]) // Restaurar línea sólida
    }
    
    // Reiniciar puntos
    fallbackPointsRef.current = []
    fallbackStrokeIdRef.current = 0

    // Si estamos en modo tableta activa de captura física/simulada, reiniciar
    if (!useFallback && status === 'capturing') {
      startCapture(canvas)
    }
  }

  // Ejecutar limpieza al iniciar el modal o al cambiar de modo
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        handleClear()
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [isOpen, useFallback, useMock])

  // OBTENER POSICIÓN RELATIVA DEL MOUSE O TOUCH
  const getPointerPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 }
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      }
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }
  }

  // GESTIÓN DE DIBUJO MANUAL (MOUSE / PANTALLA TÁCTIL LOCAL)
  const startDrawingFallback = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!useFallback) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    isDrawingFallback.current = true
    fallbackStrokeIdRef.current += 1
    
    const pos = getPointerPos(e)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    ctx.strokeStyle = '#1e1b4b' // Tono índigo/slate oscuro muy elegante
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    
    fallbackPointsRef.current.push({
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      pressure: 512, // Presión estándar de mouse
      time: Date.now(),
      strokeId: fallbackStrokeIdRef.current,
    })
  }

  const drawFallback = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!useFallback || !isDrawingFallback.current) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const pos = getPointerPos(e)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()

    fallbackPointsRef.current.push({
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      pressure: 512,
      time: Date.now(),
      strokeId: fallbackStrokeIdRef.current,
    })
  }

  const stopDrawingFallback = () => {
    isDrawingFallback.current = false
  }

  // CONFIRMAR Y GUARDAR FIRMA
  const handleSave = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    // Obtener la imagen en PNG Base64
    const dataUrl = canvas.toDataURL('image/png')
    
    // Decidir de dónde obtener los puntos vectoriales
    const finalPoints = useFallback ? fallbackPointsRef.current : wacomPoints

    onSave(dataUrl, finalPoints)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px] bg-slate-950 border border-slate-800 text-slate-100 shadow-2xl overflow-hidden rounded-2xl">
        
        {/* EFECTO DE LUZ DE FONDO */}
        <div className="absolute top-0 left-1/4 w-1/2 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 blur-sm pointer-events-none" />

        <DialogHeader className="pb-2">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 tracking-tight">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <PenTool className="h-5 w-5" />
            </div>
            <span>{title}</span>
          </DialogTitle>
        </DialogHeader>

        {/* CONTROLES DE CONFIGURACIÓN Y ESTADO */}
        <div className="flex flex-col gap-3.5 p-4 bg-slate-900/40 rounded-xl border border-slate-900 text-xs">
          
          {/* SWITCH DE MODO SIMULADOR */}
          <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-slate-300">Modo Simulador de SDK</span>
              <span className="text-[10px] text-slate-500">Permite simular respuestas del hardware sin tableta física</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                id="wacom-mock-mode"
                checked={useMock}
                onCheckedChange={setUseMock}
                className="data-[state=checked]:bg-indigo-600"
              />
              <Label htmlFor="wacom-mock-mode" className="text-slate-400 cursor-pointer font-medium">
                {useMock ? 'Activado' : 'Desactivado'}
              </Label>
            </div>
          </div>

          {/* ESTADO DE CONEXIÓN */}
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Estado del servicio:</span>
            {sdk.error ? (
              <Badge variant="destructive" className="font-semibold px-2 py-0.5">SDK No Cargado</Badge>
            ) : status === 'error' ? (
              <Badge className="bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold px-2 py-0.5">
                Tableta desconectada
              </Badge>
            ) : status === 'capturing' ? (
              <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold px-2 py-0.5 animate-pulse">
                Firmando en tableta...
              </Badge>
            ) : status === 'connected' ? (
              <Badge className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-semibold px-2 py-0.5">
                Conectado / Listo
              </Badge>
            ) : (
              <Badge variant="outline" className="text-slate-400 border-slate-800 px-2 py-0.5">{statusMessage}</Badge>
            )}
          </div>

          {/* MENSAJE EXPLICATIVO DEL ESTADO */}
          <div className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/40 p-2 rounded border border-slate-900/60">
            {useMock ? (
              <span className="text-indigo-300">
                ✨ <strong>Modo Simulador:</strong> Puedes generar una firma de prueba animada con el botón &quot;Simular Firma&quot;, o firmar directamente usando el Mouse/Táctil.
              </span>
            ) : (
              <span>
                ℹ️ {statusMessage}
              </span>
            )}
          </div>

          {/* SELECCIÓN DE ENTRADA (WACOM VS MOUSE/TOUCH FALLBACK) */}
          <div className="flex items-center justify-between border-t border-slate-900 pt-2.5">
            <span className="text-slate-400 font-medium">Lienzo de dibujo activo:</span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={!useFallback ? 'default' : 'outline'}
                onClick={() => setUseFallback(false)}
                disabled={!isWacomAvailable && !useMock}
                className={`text-[10px] h-6 px-2.5 font-semibold transition-all ${
                  !useFallback 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500' 
                    : 'border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Tablet className="h-3.5 w-3.5 mr-1" /> Wacom STU
              </Button>
              <Button
                size="sm"
                variant={useFallback ? 'default' : 'outline'}
                onClick={() => setUseFallback(true)}
                className={`text-[10px] h-6 px-2.5 font-semibold transition-all ${
                  useFallback 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500' 
                    : 'border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Monitor className="h-3.5 w-3.5 mr-1" /> Mouse / Touch
              </Button>
            </div>
          </div>
        </div>

        {/* CONTENEDOR DEL CANVAS */}
        <div className="relative flex flex-col items-center justify-center p-5 bg-slate-950 rounded-2xl border border-slate-900/80 shadow-inner group">
          <canvas
            ref={canvasRef}
            width={460}
            height={220}
            className={`bg-white rounded-xl cursor-crosshair border border-slate-800 transition-all duration-300 max-w-full ${
              useFallback 
                ? 'ring-2 ring-indigo-500/20 border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
                : 'shadow-md shadow-black/40'
            }`}
            onMouseDown={startDrawingFallback}
            onMouseMove={drawFallback}
            onMouseUp={stopDrawingFallback}
            onMouseLeave={stopDrawingFallback}
            onTouchStart={startDrawingFallback}
            onTouchMove={drawFallback}
            onTouchEnd={stopDrawingFallback}
          />
          
          {/* LÍNEA GUÍA E INDICADORES SOBRE EL CANVAS */}
          {useFallback && (
            <span className="absolute bottom-10 text-[10px] text-slate-400 font-medium pointer-events-none tracking-wide bg-slate-950/70 py-1 px-3.5 rounded-full backdrop-blur-sm border border-slate-800/80">
              Dibuje aquí con su mouse, lápiz táctil o dedo
            </span>
          )}

          {/* BOTÓN INICIAL DE WACOM CAPTURE */}
          {!useFallback && status === 'connected' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-xl flex items-center justify-center flex-col gap-3 p-4 transition-all duration-300">
              <Tablet className="h-10 w-10 text-indigo-400 animate-bounce" />
              <p className="text-sm font-medium text-slate-300 text-center">Tableta Wacom lista para capturar firma</p>
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 shadow-lg shadow-indigo-500/20 font-semibold"
                onClick={() => startCapture(canvasRef.current)}
              >
                Iniciar captura en tableta
              </Button>
            </div>
          )}
        </div>

        {/* BOTÓN EXTRA MOCK: SIMULAR ACCIÓN AUTOMÁTICA */}
        {useMock && !useFallback && status === 'capturing' && (
          <div className="flex justify-center -mt-2">
            <Button
              size="xs"
              variant="outline"
              onClick={() => simulateSignature(canvasRef.current)}
              className="text-[10px] bg-violet-950/20 border-violet-800 text-violet-300 hover:bg-violet-900/30 h-7 px-3 rounded-full flex items-center gap-1 font-semibold animate-pulse"
            >
              <Sparkles className="h-3 w-3" /> Generar Firma de Prueba Simulada
            </Button>
          </div>
        )}

        {/* BOTONES DE ACCIÓN DEL MODAL */}
        <DialogFooter className="flex sm:justify-between items-center gap-3 border-t border-slate-900 pt-4 mt-1">
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-slate-100 flex-1 sm:flex-initial"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Limpiar
            </Button>
            {!useFallback && !useMock && (
              <Button
                variant="outline"
                size="sm"
                onClick={connect}
                className="border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-slate-100 flex-1 sm:flex-initial"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reconectar
              </Button>
            )}
          </div>
          <div className="flex gap-2.5 w-full sm:w-auto justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 hover:bg-slate-900 flex-1 sm:flex-initial"
            >
              <X className="h-4 w-4 mr-2" />
              Cerrar
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex-1 sm:flex-initial shadow-lg shadow-indigo-600/20"
            >
              <Check className="h-4 w-4 mr-2" />
              Confirmar Firma
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
export default WacomSignatureModal
