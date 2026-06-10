import { useState, useEffect, useRef } from 'react'

export type TabletStatus = 'idle' | 'connecting' | 'connected' | 'capturing' | 'completed' | 'error'

export interface SignaturePoint {
  x: number
  y: number
  pressure: number
  time: number
  strokeId: number
}

interface UseWacomTabletProps {
  sdkReady: boolean
  useMock?: boolean
  onSignatureCaptured?: (base64Png: string, points: SignaturePoint[]) => void
}

export function useWacomTablet({ sdkReady, useMock = false, onSignatureCaptured }: UseWacomTabletProps) {
  const [status, setStatus] = useState<TabletStatus>('idle')
  const [statusMessage, setStatusMessage] = useState('Esperando inicialización...')
  const [isWacomAvailable, setIsWacomAvailable] = useState(false)
  
  const tabletRef = useRef<any>(null)
  const capabilityRef = useRef<any>(null)
  const informationRef = useRef<any>(null)
  
  // Datos vectoriales de la firma
  const pointsRef = useRef<SignaturePoint[]>([])
  const strokeIdRef = useRef<number>(0)
  const lastPenStateRef = useRef<number>(0) // 0: up, 1: down
  
  // Limpieza automática al desmontar
  useEffect(() => {
    return () => {
      disconnectTablet()
    }
  }, [])

  const disconnectTablet = async () => {
    if (useMock) {
      setStatus('idle')
      setStatusMessage('Simulador de tableta desconectado.')
      setIsWacomAvailable(false)
      pointsRef.current = []
      strokeIdRef.current = 0
      return
    }

    if (tabletRef.current) {
      try {
        await tabletRef.current.disconnect()
      } catch (e) {
        console.warn('Error al desconectar la tableta física:', e)
      }
      tabletRef.current = null
      setStatus('idle')
      setStatusMessage('Tableta desconectada.')
    }
  }

  const checkServiceAndConnect = async () => {
    pointsRef.current = []
    strokeIdRef.current = 0
    lastPenStateRef.current = 0

    if (useMock) {
      setStatus('connecting')
      setStatusMessage('Buscando tableta simulada...')
      setTimeout(() => {
        setIsWacomAvailable(true)
        setStatus('connected')
        setStatusMessage('Conectado a Wacom STU-430 (Modo Simulador)')
      }, 800)
      return
    }

    if (!sdkReady) {
      setStatus('error')
      setStatusMessage('El SDK de Wacom no está cargado. Use el modo simulador.')
      return
    }

    setStatus('connecting')
    setStatusMessage('Buscando servicio de firma Wacom SigCaptX...')

    const WacomGSS = (window as any).WacomGSS
    if (!WacomGSS || !WacomGSS.STU) {
      setStatus('error')
      setStatusMessage('Clase WacomGSS.STU no encontrada en el window.')
      return
    }

    try {
      // 1. Detectar dispositivos USB conectados
      const devices = await new Promise<any[]>((resolve, reject) => {
        WacomGSS.STU.getUsbDevices().then(
          (res: any) => resolve(res),
          (err: any) => reject(err)
        )
      })

      if (!devices || devices.length === 0) {
        setIsWacomAvailable(false)
        setStatus('error')
        setStatusMessage('No se encontraron tabletas Wacom STU conectadas por USB.')
        return
      }

      const device = devices[0]
      const tablet = new WacomGSS.STU.Tablet()

      // 2. Conectar al dispositivo
      await new Promise<void>((resolve, reject) => {
        tablet.connect(device).then(
          () => resolve(),
          (err: any) => reject(err)
        )
      })

      tabletRef.current = tablet
      setIsWacomAvailable(true)
      setStatus('connected')
      setStatusMessage(`Conectado a ${device.modelName || 'Wacom STU-430'}`)

      // 3. Obtener especificaciones del modelo para escalado
      capabilityRef.current = await new Promise<any>((resolve, reject) => {
        tablet.getCapability().then(
          (res: any) => resolve(res),
          (err: any) => reject(err)
        )
      })

      informationRef.current = await new Promise<any>((resolve, reject) => {
        tablet.getInformation().then(
          (res: any) => resolve(res),
          (err: any) => reject(err)
        )
      })

    } catch (error: any) {
      console.error('Error al conectar con SigCaptX:', error)
      setIsWacomAvailable(false)
      setStatus('error')
      setStatusMessage('Servicio de firma local no responde (Verifica SigCaptX en el puerto 9000).')
    }
  }

  const startCapture = async (previewCanvas: HTMLCanvasElement | null) => {
    if (!previewCanvas) return
    const ctx = previewCanvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
      // Dibujar línea base de firma
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(30, previewCanvas.height - 40)
      ctx.lineTo(previewCanvas.width - 30, previewCanvas.height - 40)
      ctx.stroke()
    }

    pointsRef.current = []
    strokeIdRef.current = 1
    lastPenStateRef.current = 0

    if (useMock) {
      setStatus('capturing')
      setStatusMessage('Simulador de Wacom STU-430 activo. Presione con el mouse o lápiz en el canvas o genere una firma simulada.')
      return
    }

    if (!tabletRef.current) return

    setStatus('capturing')
    setStatusMessage('Por favor, firme en la tableta Wacom STU-430...')

    try {
      const tablet = tabletRef.current
      const capability = capabilityRef.current

      // Activar escritura digital en la tableta
      await tablet.setInkingMode(0x01)

      // Registrar callback para datos del lápiz en tiempo real
      tablet.setPenDataCallback((data: any) => {
        // data contiene: x, y, pressure, sw
        // data.sw === 1 significa lápiz abajo, data.sw === 0 significa lápiz arriba.
        const isPenDown = data.sw === 1

        // Si cambia el estado de arriba a abajo, incrementamos el ID del trazo
        if (isPenDown && lastPenStateRef.current === 0) {
          strokeIdRef.current += 1
        }
        lastPenStateRef.current = isPenDown ? 1 : 0

        if (isPenDown) {
          // Escalar coordenadas del LCD de la tableta al canvas HTML
          const scaleX = previewCanvas.width / capability.screenWidth
          const scaleY = previewCanvas.height / capability.screenHeight
          const canvasX = data.x * scaleX
          const canvasY = data.y * scaleY

          if (ctx) {
            ctx.strokeStyle = '#0f172a'
            ctx.lineWidth = Math.max(1, (data.pressure / capability.maxPressure) * 4) // Ajuste de grosor basado en presión
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'

            const currentStrokePoints = pointsRef.current.filter(p => p.strokeId === strokeIdRef.current)
            if (currentStrokePoints.length === 0) {
              ctx.beginPath()
              ctx.moveTo(canvasX, canvasY)
            } else {
              const prevPoint = currentStrokePoints[currentStrokePoints.length - 1]
              const prevCanvasX = prevPoint.x * scaleX
              const prevCanvasY = prevPoint.y * scaleY
              ctx.beginPath()
              ctx.moveTo(prevCanvasX, prevCanvasY)
              ctx.lineTo(canvasX, canvasY)
              ctx.stroke()
            }
          }

          // Guardar el punto vectorial
          pointsRef.current.push({
            x: data.x,
            y: data.y,
            pressure: data.pressure,
            time: Date.now(),
            strokeId: strokeIdRef.current,
          })
        }
      })
    } catch (err) {
      setStatus('error')
      setStatusMessage('Error al establecer la captura en la tableta física.')
    }
  }

  // Genera un trazo automático simulando una firma para depuración
  const simulateSignature = (previewCanvas: HTMLCanvasElement | null) => {
    if (!previewCanvas) return
    const ctx = previewCanvas.getContext('2d')
    if (!ctx) return

    setStatus('capturing')
    setStatusMessage('Generando firma simulada en progreso...')
    pointsRef.current = []
    strokeIdRef.current = 1

    const height = previewCanvas.height
    
    // Trazos simulados (2 trazos separados para probar los strokeId)
    // Trazo 1: Una curva sinusoidal simulando el nombre
    let t = 0
    const stroke1Points: SignaturePoint[] = []
    const startX1 = 50
    const startY1 = height - 60
    
    // Dibujamos el primer trazo paso a paso con una animación
    const drawStroke1 = () => {
      if (t > 40) {
        // Fin trazo 1, iniciar trazo 2 después de una pequeña pausa
        strokeIdRef.current = 2
        t = 0
        setTimeout(drawStroke2, 200)
        return
      }
      
      const x = startX1 + t * 6
      const y = startY1 - Math.sin(t * 0.4) * 20 - (t * 0.3) // oscilación con caída
      // Presión simulada con pico al centro
      const pressure = Math.round(300 + Math.sin(t * 0.08) * 500)
      
      const pt: SignaturePoint = {
        x: Math.round(x),
        y: Math.round(y),
        pressure,
        time: Date.now(),
        strokeId: 1
      }
      
      stroke1Points.push(pt)
      pointsRef.current.push(pt)

      ctx.strokeStyle = '#1e1b4b'
      ctx.lineWidth = Math.max(1, (pressure / 1024) * 4)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      if (t === 0) {
        ctx.beginPath()
        ctx.moveTo(x, y)
      } else {
        const prev = stroke1Points[t - 1]
        ctx.beginPath()
        ctx.moveTo(prev.x, prev.y)
        ctx.lineTo(x, y)
        ctx.stroke()
      }

      t++
      requestAnimationFrame(drawStroke1)
    }

    // Trazo 2: Una línea cruzada rápida
    const stroke2Points: SignaturePoint[] = []
    const startX2 = 80
    const startY2 = height - 90
    
    const drawStroke2 = () => {
      if (t > 25) {
        // Completado
        setStatus('completed')
        setStatusMessage('Firma simulada generada con éxito.')
        if (onSignatureCaptured) {
          const base64 = previewCanvas.toDataURL('image/png')
          onSignatureCaptured(base64, pointsRef.current)
        }
        return
      }

      const x = startX2 + t * 9
      const y = startY2 + t * 2
      const pressure = Math.round(400 - t * 8) // presión decreciente al final

      const pt: SignaturePoint = {
        x: Math.round(x),
        y: Math.round(y),
        pressure,
        time: Date.now(),
        strokeId: 2
      }

      stroke2Points.push(pt)
      pointsRef.current.push(pt)

      ctx.strokeStyle = '#1e1b4b'
      ctx.lineWidth = Math.max(1, (pressure / 1024) * 4)

      if (t === 0) {
        ctx.beginPath()
        ctx.moveTo(x, y)
      } else {
        const prev = stroke2Points[t - 1]
        ctx.beginPath()
        ctx.moveTo(prev.x, prev.y)
        ctx.lineTo(x, y)
        ctx.stroke()
      }

      t++
      requestAnimationFrame(drawStroke2)
    }

    drawStroke1()
  }

  return {
    status,
    statusMessage,
    isWacomAvailable,
    connect: checkServiceAndConnect,
    disconnect: disconnectTablet,
    startCapture,
    simulateSignature,
    points: pointsRef.current,
    setPoints: (pts: SignaturePoint[]) => { pointsRef.current = pts },
    strokeIdRef,
  }
}
