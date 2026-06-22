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
  const isDownRef = useRef<boolean>(false)
  const reportHandlerRef = useRef<any>(null)
  const capabilityRef = useRef<any>(null)
  const lastPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const clickBtnRef = useRef<number>(-1)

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

  const drawSTUDisplay = async (tablet: any, capability: any, p: any) => {
    const offCanvas = document.createElement('canvas')
    offCanvas.width = capability.screenWidth
    offCanvas.height = capability.screenHeight
    const offCtx = offCanvas.getContext('2d')
    const encodingMode = p.EncodingMode.EncodingMode_1bit;
    
    if (offCtx) {
      offCtx.fillStyle = 'white'
      offCtx.fillRect(0, 0, offCanvas.width, offCanvas.height)

      // Replicate the buttons layout and math from demobuttons.html
      const w2 = Math.floor(capability.screenWidth / 3)
      const w3 = Math.floor(capability.screenWidth / 3)
      const w1 = capability.screenWidth - w2 - w3
      const y = Math.floor(capability.screenHeight * 6 / 7)
      const h = capability.screenHeight - y

      const buttons = [
        { bounds: { x: 0, y, width: w1, height: h }, text: 'OK' },
        { bounds: { x: w1, y, width: w2, height: h }, text: 'Limpiar' },
        { bounds: { x: w1 + w2, y, width: w3, height: h }, text: 'Cancelar' }
      ]

      buttons.forEach(btn => {
        // Draw button background (lightgrey)
        offCtx.fillStyle = '#e2e8f0'
        offCtx.fillRect(btn.bounds.x, btn.bounds.y, btn.bounds.width, btn.bounds.height)
        
        // Draw button border
        offCtx.strokeStyle = 'black'
        offCtx.lineWidth = 1
        offCtx.strokeRect(btn.bounds.x, btn.bounds.y, btn.bounds.width, btn.bounds.height)
        
        // Draw button text centered
        offCtx.fillStyle = 'black'
        offCtx.font = '14px Arial'
        offCtx.textAlign = 'center'
        offCtx.textBaseline = 'middle'
        offCtx.fillText(btn.text, btn.bounds.x + btn.bounds.width / 2, btn.bounds.y + btn.bounds.height / 2)
      })

      // Guide line (dashed, 15px above the buttons)
      offCtx.beginPath()
      offCtx.lineWidth = 1
      offCtx.strokeStyle = 'black'
      offCtx.setLineDash([3, 3])
      offCtx.moveTo(20, y - 15)
      offCtx.lineTo(capability.screenWidth - 20, y - 15)
      offCtx.stroke()
      offCtx.setLineDash([])

      const canvasImage = offCanvas.toDataURL('image/jpeg')
      const imgData = await new Promise((resolve, reject) => {
        WacomGSS.STU.ProtocolHelper.resizeAndFlatten(
          canvasImage, 0, 0, 0, 0,
          capability.screenWidth, capability.screenHeight,
          encodingMode, 1, false, 0, true
        ).then(resolve, reject)
      })
      await tablet.writeImage(encodingMode, imgData)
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
      // El servicio SigCaptX puede tardar unos milisegundos/segundos en establecer la conexión WebSocket
      let retries = 0;
      while (!WacomGSS.STU.isServiceReady() && retries < 10) {
        await new Promise(resolve => setTimeout(resolve, 500));
        retries++;
      }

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
    }

    pointsRef.current = []
    strokeIdRef.current = 0
    isDownRef.current = false
    lastPointRef.current = { x: 0, y: 0 }
    clickBtnRef.current = -1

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

      const p = new WacomGSS.STU.Protocol()
      const isOptionModeSupported = await tablet.isSupported(p.ReportId.ReportId_PenDataOptionMode)
      
      if (isOptionModeSupported) {
        const productId = await tablet.getProductId()
        let penDataOptionMode = p.PenDataOptionMode.PenDataOptionMode_None
        
        // Configuramos la alta resolución de escaneo según el modelo
        if (productId === WacomGSS.STU.ProductId.ProductId_430 || 
            productId === WacomGSS.STU.ProductId.ProductId_530 ||
            productId === WacomGSS.STU.ProductId.ProductId_540) {
          penDataOptionMode = p.PenDataOptionMode.PenDataOptionMode_TimeCountSequence
        } else if (productId === WacomGSS.STU.ProductId.ProductId_520A) {
          penDataOptionMode = p.PenDataOptionMode.PenDataOptionMode_TimeCount
        }
        
        await tablet.setPenDataOptionMode(penDataOptionMode)
      }

      await drawSTUDisplay(tablet, capability, p)

      // Habilitar tinta después de dibujar la pantalla
      await tablet.setInkingMode(p.InkingMode.InkingMode_On)

      const reportHandler = new WacomGSS.STU.ProtocolHelper.ReportHandler()

      reportHandler.onReportPenData = (report: any) => {
        processPenData(report, capability, ctx)
      }
      reportHandler.onReportPenDataOption = (report: any) => {
        processPenData(report, capability, ctx)
      }
      reportHandler.onReportPenDataTimeCountSequence = (report: any) => {
        processPenData(report, capability, ctx)
      }
      reportHandler.onReportPenDataEncrypted = (report: any) => {
        if (report.penData) {
          for (const pd of report.penData) {
            processPenData(pd, capability, ctx)
          }
        }
      }
      reportHandler.onReportPenDataEncryptedOption = (report: any) => {
        if (report.penData) {
          for (const pd of report.penData) {
            processPenData(pd, capability, ctx)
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

  const processPenData = (data: any, capability: any, ctx: CanvasRenderingContext2D | null) => {
    if (!ctx || !capability) return

    const previewCanvas = previewCanvasRef.current
    if (!previewCanvas) return

    // Calculate isDown2 using the Wacom ink threshold logic
    const inkThreshold = { onPressureMark: 100, offPressureMark: 50 }
    const isDown = isDownRef.current
    const isDown2 = isDown 
      ? !(data.pressure <= inkThreshold.offPressureMark) 
      : (data.pressure > inkThreshold.onPressureMark)

    // Map raw digitizer coordinates to physical STU tablet screen coordinates
    const screenX = Math.round((data.x * capability.screenWidth) / capability.tabletMaxX)
    const screenY = Math.round((data.y * capability.screenHeight) / capability.tabletMaxY)
    const nextPoint = { x: screenX, y: screenY }

    // Button boundaries layout (across the bottom of the screen)
    const w2 = Math.floor(capability.screenWidth / 3)
    const w3 = Math.floor(capability.screenWidth / 3)
    const w1 = capability.screenWidth - w2 - w3
    const y = Math.floor(capability.screenHeight * 6 / 7)
    const h = capability.screenHeight - y

    const buttonBounds = [
      { x: 0, y, width: w1, height: h }, // OK
      { x: w1, y, width: w2, height: h }, // Limpiar
      { x: w1 + w2, y, width: w3, height: h } // Cancelar
    ]

    let btn = -1
    for (let i = 0; i < buttonBounds.length; i++) {
      const bounds = buttonBounds[i]
      if (nextPoint.x >= bounds.x && nextPoint.x <= bounds.x + bounds.width &&
          nextPoint.y >= bounds.y && nextPoint.y <= bounds.y + bounds.height) {
        btn = i
        break
      }
    }

    // Button actions based on pen press/release transitions
    if (isDown && !isDown2) {
      // Release
      if (btn !== -1 && clickBtnRef.current === btn) {
        if (btn === 0) {
          // OK button clicked
          console.log('STU: OK Clicked')
          if (onSignatureCaptured) {
            const base64 = previewCanvas.toDataURL('image/png')
            onSignatureCaptured(base64, pointsRef.current)
          }
        } else if (btn === 1) {
          // Limpiar button clicked
          console.log('STU: Clear Clicked')
          ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
          pointsRef.current = []
          strokeIdRef.current = 1
          isDownRef.current = false
          lastPointRef.current = { x: 0, y: 0 }
          clickBtnRef.current = -1

          if (tabletRef.current) {
            const p = new WacomGSS.STU.Protocol()
            tabletRef.current.setClearScreen().then(() => {
              drawSTUDisplay(tabletRef.current, capability, p)
            }).catch((err: any) => {
              console.error('Error clearing tablet screen:', err)
            })
          }
        } else if (btn === 2) {
          // Cancelar button clicked
          console.log('STU: Cancel Clicked')
          disconnectTablet()
        }
      }
      clickBtnRef.current = -1
    } else if (btn !== -1 && !isDown && isDown2) {
      // Press
      clickBtnRef.current = btn
    }

    // Drawing signature stroke (only if outside button bounds to avoid drawing inside the buttons)
    if (btn === -1) {
      if (!isDown && isDown2) {
        lastPointRef.current = nextPoint
      }

      const dist = Math.pow(lastPointRef.current.x - nextPoint.x, 2) + Math.pow(lastPointRef.current.y - nextPoint.y, 2)

      if ((isDown2 && dist > 10) || (isDown && !isDown2)) {
        // Draw segment on preview canvas (scale physical coordinates to canvas size)
        const scaleX = previewCanvas.width / capability.screenWidth
        const scaleY = previewCanvas.height / capability.screenHeight

        const startX = lastPointRef.current.x * scaleX
        const startY = lastPointRef.current.y * scaleY
        const endX = nextPoint.x * scaleX
        const endY = nextPoint.y * scaleY

        ctx.strokeStyle = '#0f172a'
        ctx.lineWidth = 3.0 // Constant high-quality stroke width
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(endX, endY)
        ctx.stroke()
        ctx.closePath()

        // Track new stroke id
        if (!isDown && isDown2) {
          strokeIdRef.current += 1
        }

        // Store captured point
        pointsRef.current.push({
          x: data.x ?? 0,
          y: data.y ?? 0,
          pressure: data.pressure ?? 0,
          time: Date.now(),
          strokeId: strokeIdRef.current
        })

        lastPointRef.current = nextPoint
      }
    }

    isDownRef.current = isDown2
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
