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
  const [statusMessage, setStatusMessage] = useState('Esperando inicializacion...')
  const [isWacomAvailable, setIsWacomAvailable] = useState(false)

  const tabletRef = useRef<any>(null)
  const usbInterfaceRef = useRef<any>(null)
  const reportHandlerRef = useRef<any>(null)
  const capabilityRef = useRef<any>(null)

  const pointsRef = useRef<SignaturePoint[]>([])
  const strokeIdRef = useRef<number>(0)
  const lastPenStateRef = useRef<number>(0)
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const WacomGSS = (typeof window !== 'undefined' ? (window as any).WacomGSS : null)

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

    try {
      if (reportHandlerRef.current) {
        await reportHandlerRef.current.stopReporting()
        reportHandlerRef.current = null
      }
    } catch (e) {
      console.warn('Error stopping report handler:', e)
    }

    try {
      if (tabletRef.current) {
        await tabletRef.current.disconnect()
        tabletRef.current = null
      }
    } catch (e) {
      console.warn('Error disconnecting tablet:', e)
    }

    try {
      if (usbInterfaceRef.current) {
        await usbInterfaceRef.current.disconnect()
        usbInterfaceRef.current = null
      }
    } catch (e) {
      console.warn('Error disconnecting USB interface:', e)
    }

    setStatus('idle')
    setStatusMessage('Tableta desconectada.')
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
        setStatusMessage('Conectado a Wacom STU (Modo Simulador)')
      }, 800)
      return
    }

    if (!sdkReady || !WacomGSS || !WacomGSS.STU) {
      setStatus('error')
      setStatusMessage('El SDK de Wacom no esta cargado.')
      return
    }

    setStatus('connecting')
    setStatusMessage('Buscando servicio de firma Wacom...')

    try {
      if (!WacomGSS.STU.isServiceReady()) {
        setStatus('error')
        setStatusMessage('El servicio SigCaptX no esta listo (puerto 9000).')
        return
      }

      const devices: any[] = await new Promise((resolve, reject) => {
        WacomGSS.STU.getUsbDevices().then(resolve, reject)
      })

      if (!devices || devices.length === 0) {
        setIsWacomAvailable(false)
        setStatus('error')
        setStatusMessage('No se encontraron tabletas Wacom STU conectadas.')
        return
      }

      const device = devices[0]

      const usbInterface = new WacomGSS.STU.UsbInterface()
      await new Promise((resolve, reject) => {
        usbInterface.Constructor().then(resolve, reject)
      })
      usbInterfaceRef.current = usbInterface

      await new Promise((resolve, reject) => {
        usbInterface.connect(device, true).then(resolve, reject)
      })

      const tablet = new WacomGSS.STU.Tablet()
      await new Promise((resolve, reject) => {
        tablet.Constructor(usbInterface).then(resolve, reject)
      })
      tabletRef.current = tablet

      const capability = await new Promise((resolve, reject) => {
        tablet.getCapability().then(resolve, reject)
      })
      capabilityRef.current = capability

      const info = await new Promise((resolve, reject) => {
        tablet.getInformation().then(resolve, reject)
      })

      setIsWacomAvailable(true)
      setStatus('connected')
      setStatusMessage(`Conectado a ${(info as any).modelName || 'Wacom STU'} (${(capability as any).screenWidth}x${(capability as any).screenHeight})`)

    } catch (error: any) {
      console.error('Error al conectar tableta Wacom:', error)
      setIsWacomAvailable(false)
      setStatus('error')
      setStatusMessage(`Error de conexion: ${error.message || 'Desconocido'}`)
    }
  }

  const startCapture = async (previewCanvas: HTMLCanvasElement | null) => {
    if (!previewCanvas) return
    previewCanvasRef.current = previewCanvas

    const ctx = previewCanvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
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
      setStatusMessage('Modo simulador activo. Use el canvas o genere firma de prueba.')
      return
    }

    if (!tabletRef.current) {
      setStatus('error')
      setStatusMessage('No hay tableta conectada.')
      return
    }

    setStatus('capturing')
    setStatusMessage('Firme en la tableta Wacom STU...')

    try {
      const tablet = tabletRef.current
      const capability = capabilityRef.current

      await tablet.setInkingMode(0x01)

      const reportHandler = new WacomGSS.STU.ProtocolHelper.ReportHandler()

      reportHandler.onReportPenData = (report: any) => {
        processPenData(report, capability, ctx)
        pointsRef.current.push(buildPoint(report))
      }
      reportHandler.onReportPenDataOption = (report: any) => {
        processPenData(report, capability, ctx)
        pointsRef.current.push(buildPoint(report))
      }
      reportHandler.onReportPenDataTimeCountSequence = (report: any) => {
        processPenData(report, capability, ctx)
        pointsRef.current.push(buildPoint(report))
      }
      reportHandler.onReportPenDataEncrypted = (report: any) => {
        if (report.penData) {
          for (const pd of report.penData) {
            processPenData(pd, capability, ctx)
            pointsRef.current.push(buildPoint(pd))
          }
        }
      }
      reportHandler.onReportPenDataEncryptedOption = (report: any) => {
        if (report.penData) {
          for (const pd of report.penData) {
            processPenData(pd, capability, ctx)
            pointsRef.current.push(buildPoint(pd))
          }
        }
      }
      reportHandler.onReportEventDataSignature = (_report: any) => {
        if (onSignatureCaptured) {
          const canvas = previewCanvasRef.current
          if (canvas) {
            const base64 = canvas.toDataURL('image/png')
            onSignatureCaptured(base64, pointsRef.current)
          }
        }
      }

      reportHandlerRef.current = reportHandler
      await reportHandler.startReporting(tablet, true)

    } catch (err) {
      setStatus('error')
      setStatusMessage('Error al iniciar captura en la tableta.')
    }
  }

  const buildPoint = (data: any): SignaturePoint => {
    const isPenDown = data.sw === 1
    if (isPenDown && lastPenStateRef.current === 0) {
      strokeIdRef.current += 1
    }
    lastPenStateRef.current = isPenDown ? 1 : 0
    return {
      x: data.x ?? 0,
      y: data.y ?? 0,
      pressure: data.pressure ?? 0,
      time: Date.now(),
      strokeId: strokeIdRef.current,
    }
  }

  const processPenData = (data: any, capability: any, ctx: CanvasRenderingContext2D | null) => {
    if (!ctx || !capability || data.sw !== 1) return

    const previewCanvas = previewCanvasRef.current
    if (!previewCanvas) return

    const scaleX = previewCanvas.width / capability.screenWidth
    const scaleY = previewCanvas.height / capability.screenHeight
    const cx = (data.x ?? 0) * scaleX
    const cy = (data.y ?? 0) * scaleY

    ctx.strokeStyle = '#0f172a'
    ctx.lineWidth = Math.max(1, ((data.pressure ?? 0) / 1024) * 4)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const currentStroke = pointsRef.current.filter(p => p.strokeId === strokeIdRef.current)
    if (currentStroke.length === 0) {
      ctx.beginPath()
      ctx.moveTo(cx, cy)
    } else {
      const prev = currentStroke[currentStroke.length - 1]
      const px = prev.x * scaleX
      const py = prev.y * scaleY
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(cx, cy)
      ctx.stroke()
    }
  }

  const simulateSignature = (previewCanvas: HTMLCanvasElement | null) => {
    if (!previewCanvas) return
    const ctx = previewCanvas.getContext('2d')
    if (!ctx) return

    setStatus('capturing')
    setStatusMessage('Generando firma simulada...')
    pointsRef.current = []
    strokeIdRef.current = 1

    const height = previewCanvas.height
    let t = 0
    const stroke1Points: SignaturePoint[] = []
    const startX1 = 50
    const startY1 = height - 60

    const drawStroke1 = () => {
      if (t > 40) {
        strokeIdRef.current = 2
        t = 0
        setTimeout(drawStroke2, 200)
        return
      }
      const x = startX1 + t * 6
      const y = startY1 - Math.sin(t * 0.4) * 20 - (t * 0.3)
      const pressure = Math.round(300 + Math.sin(t * 0.08) * 500)
      const pt: SignaturePoint = { x: Math.round(x), y: Math.round(y), pressure, time: Date.now(), strokeId: 1 }
      stroke1Points.push(pt)
      pointsRef.current.push(pt)
      ctx.strokeStyle = '#1e1b4b'
      ctx.lineWidth = Math.max(1, (pressure / 1024) * 4)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      if (t === 0) { ctx.beginPath(); ctx.moveTo(x, y) }
      else { const prev = stroke1Points[t - 1]; ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(x, y); ctx.stroke() }
      t++
      requestAnimationFrame(drawStroke1)
    }

    const stroke2Points: SignaturePoint[] = []
    const startX2 = 80
    const startY2 = height - 90

    const drawStroke2 = () => {
      if (t > 25) {
        setStatus('completed')
        setStatusMessage('Firma simulada generada.')
        if (onSignatureCaptured) {
          onSignatureCaptured(previewCanvas.toDataURL('image/png'), pointsRef.current)
        }
        return
      }
      const x = startX2 + t * 9
      const y = startY2 + t * 2
      const pressure = Math.round(400 - t * 8)
      const pt: SignaturePoint = { x: Math.round(x), y: Math.round(y), pressure, time: Date.now(), strokeId: 2 }
      stroke2Points.push(pt)
      pointsRef.current.push(pt)
      ctx.strokeStyle = '#1e1b4b'
      ctx.lineWidth = Math.max(1, (pressure / 1024) * 4)
      if (t === 0) { ctx.beginPath(); ctx.moveTo(x, y) }
      else { const prev = stroke2Points[t - 1]; ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(x, y); ctx.stroke() }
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
