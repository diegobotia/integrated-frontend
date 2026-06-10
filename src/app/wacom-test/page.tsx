'use client'

import React, { useState } from 'react'
import { WacomSignatureModal } from '@/components/shared'
import { SignaturePoint } from '@/shared/hooks/useWacomTablet'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  PenTool, 
  Image as ImageIcon, 
  FileJson, 
  Download, 
  Trash2, 
  Activity, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react'

export default function WacomTestPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [savedSignature, setSavedSignature] = useState<string | null>(null)
  const [savedPoints, setSavedPoints] = useState<SignaturePoint[]>([])

  const handleSaveSignature = (base64Png: string, points: SignaturePoint[]) => {
    setSavedSignature(base64Png)
    setSavedPoints(points)
  }

  const handleClearSaved = () => {
    setSavedSignature(null)
    setSavedPoints([])
  }

  // Descargar los puntos vectoriales como JSON
  const downloadJson = () => {
    if (savedPoints.length === 0) return
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(savedPoints, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `firma_biometrica_${Date.now()}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Agrupar los puntos por strokeId para estadísticas
  const strokeCount = new Set(savedPoints.map(p => p.strokeId)).size
  const maxPressure = savedPoints.length > 0 ? Math.max(...savedPoints.map(p => p.pressure)) : 0
  const avgPressure = savedPoints.length > 0 ? Math.round(savedPoints.reduce((acc, p) => acc + p.pressure, 0) / savedPoints.length) : 0

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-6 sm:p-10 select-none">
      
      {/* HEADER PRINCIPAL */}
      <header className="max-w-6xl mx-auto w-full mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold px-2.5 py-0.5 text-xs">
                Módulo Clínico de Firma
              </Badge>
              <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold px-2.5 py-0.5 text-xs">
                V1.0
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
              Playground de Integración Wacom
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Entorno seguro para probar la comunicación del navegador con tabletas STU-430 y fallbacks táctiles.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 px-6 py-5 rounded-xl font-bold flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={() => setIsModalOpen(true)}
            >
              <PenTool className="h-5 w-5" />
              Abrir Modal de Firma
            </Button>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-6xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* PANEL DE INFORMACIÓN / INSTRUCCIONES */}
        <div className="space-y-6">
          <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-sm shadow-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-400" />
                Guía de Verificación
              </CardTitle>
              <CardDescription className="text-slate-400">
                Sigue estos pasos para comprobar el módulo en tu máquina:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-300">
              <div className="flex gap-3 items-start">
                <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-indigo-300 flex-shrink-0 mt-0.5">
                  1
                </div>
                <p>
                  <strong>Activa el SDK Mock:</strong> Al abrir el modal, puedes activar el switch &quot;Modo Simulador de SDK&quot; en la parte superior para probar el flujo completo de captura sin necesidad de tener conectada la tableta física.
                </p>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-indigo-300 flex-shrink-0 mt-0.5">
                  2
                </div>
                <p>
                  <strong>Firma Simulada:</strong> En el Modo Simulador, haz clic en &quot;Generar Firma de Prueba Simulada&quot; para observar cómo se dibuja automáticamente y se crean los puntos biométricos con presión variable.
                </p>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-indigo-300 flex-shrink-0 mt-0.5">
                  3
                </div>
                <p>
                  <strong>Lienzo Contingente:</strong> Si desactivas el simulador y no cuentas con la tableta STU conectada por USB, el componente activará de forma inteligente el modo **Mouse / Touch**, permitiéndote firmar directamente en el navegador.
                </p>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center font-bold text-xs text-indigo-300 flex-shrink-0 mt-0.5">
                  4
                </div>
                <p>
                  <strong>Datos Vectoriales:</strong> Al presionar &quot;Confirmar Firma&quot;, los puntos recolectados se renderizarán a la derecha, listos para guardarse en la base de datos para verificación forense.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* PANEL DE RESULTADOS */}
        <div className="space-y-6">
          {savedSignature ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              
              {/* IMAGEN DE FIRMA RENDERIZADA */}
              <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-sm shadow-xl overflow-hidden">
                <CardHeader className="pb-3 border-b border-slate-900 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-md font-bold flex items-center gap-2">
                      <ImageIcon className="h-4.5 w-4.5 text-indigo-400" />
                      Firma Capturada (PNG)
                    </CardTitle>
                    <CardDescription className="text-slate-400 text-xs">
                      Renderizado en formato rasterizado base64
                    </CardDescription>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="xs"
                    onClick={handleClearSaved}
                    className="text-slate-400 hover:text-rose-400 hover:bg-rose-950/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="flex justify-center p-6 bg-slate-950/80">
                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-md">
                    <img 
                      src={savedSignature} 
                      alt="Firma Digital" 
                      className="max-h-[140px] max-w-full object-contain"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* DATOS VECTORIALES BIOMÉTRICOS */}
              <Card className="bg-slate-900/40 border-slate-800 backdrop-blur-sm shadow-xl overflow-hidden">
                <CardHeader className="pb-3 border-b border-slate-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-md font-bold flex items-center gap-2">
                        <FileJson className="h-4.5 w-4.5 text-indigo-400" />
                        Datos Biométricos ({savedPoints.length} puntos)
                      </CardTitle>
                      <CardDescription className="text-slate-400 text-xs">
                        Coordenadas del lápiz capturadas en tiempo real
                      </CardDescription>
                    </div>
                    <Button 
                      size="sm"
                      variant="outline" 
                      onClick={downloadJson}
                      className="border-slate-800 text-slate-300 hover:bg-slate-900 text-xs flex items-center gap-1.5 h-8 font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" /> Descargar JSON
                    </Button>
                  </div>

                  {/* ESTADÍSTICAS DEL TRAZO */}
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-900 text-center">
                      <div className="text-[10px] text-slate-400 font-medium">Trazos (Alzar Lápiz)</div>
                      <div className="text-lg font-extrabold text-indigo-300 mt-0.5">{strokeCount}</div>
                    </div>
                    <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-900 text-center">
                      <div className="text-[10px] text-slate-400 font-medium">Presión Máxima</div>
                      <div className="text-lg font-extrabold text-indigo-300 mt-0.5">{maxPressure}</div>
                    </div>
                    <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-900 text-center">
                      <div className="text-[10px] text-slate-400 font-medium">Presión Promedio</div>
                      <div className="text-lg font-extrabold text-indigo-300 mt-0.5">{avgPressure}</div>
                    </div>
                  </div>
                </CardHeader>
                
                {/* LISTADO DE PUNTOS VECTORIALES */}
                <CardContent className="p-0">
                  <ScrollArea className="h-[220px]">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-950/50 text-slate-400 sticky top-0 border-b border-slate-900">
                        <tr>
                          <th className="p-2.5 pl-4 font-semibold">#</th>
                          <th className="p-2.5 font-semibold">Trazo</th>
                          <th className="p-2.5 font-semibold">Pos (X, Y)</th>
                          <th className="p-2.5 font-semibold">Presión</th>
                          <th className="p-2.5 pr-4 font-semibold text-right">Tiempo (Δ ms)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {savedPoints.slice(0, 100).map((pt, idx) => {
                          const timeDelta = idx === 0 ? 0 : pt.time - savedPoints[idx - 1].time
                          return (
                            <tr key={idx} className="border-b border-slate-900/40 hover:bg-slate-900/10">
                              <td className="p-2 pl-4 text-slate-500 font-mono">{idx + 1}</td>
                              <td className="p-2">
                                <Badge variant="outline" className="text-[10px] border-slate-800 text-slate-400 bg-slate-950/30 px-1.5 py-0 h-4">
                                  T-{pt.strokeId}
                                </Badge>
                              </td>
                              <td className="p-2 font-mono text-slate-300">
                                {pt.x}, {pt.y}
                              </td>
                              <td className="p-2">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-12 bg-slate-850 h-1.5 rounded-full overflow-hidden border border-slate-800">
                                    <div 
                                      className="bg-indigo-500 h-full" 
                                      style={{ width: `${Math.min(100, (pt.pressure / 1024) * 100)}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-[10px] text-slate-400">{pt.pressure}</span>
                                </div>
                              </td>
                              <td className="p-2 pr-4 font-mono text-slate-500 text-right">+{timeDelta}ms</td>
                            </tr>
                          )
                        })}
                        {savedPoints.length > 100 && (
                          <tr>
                            <td colSpan={5} className="p-3 text-center text-slate-500 text-xs italic bg-slate-950/20">
                              ... mostrando primeros 100 puntos de {savedPoints.length} totales ...
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </ScrollArea>
                </CardContent>
              </Card>

            </div>
          ) : (
            <Card className="bg-slate-900/20 border-slate-800/80 border-dashed backdrop-blur-sm h-[320px] flex items-center justify-center flex-col text-center p-6 rounded-2xl shadow-xl">
              <Activity className="h-10 w-10 text-slate-600 mb-3 animate-pulse" />
              <h3 className="text-md font-semibold text-slate-300">Sin datos de firma</h3>
              <p className="text-xs text-slate-500 max-w-[280px] mt-1 leading-relaxed">
                Haz clic en el botón superior para capturar una firma. El resultado se mostrará en este panel.
              </p>
            </Card>
          )}
        </div>

      </main>

      {/* MODAL WACOM */}
      <WacomSignatureModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSignature}
        title="Validación de Firma Wacom STU-430"
        defaultUseMock={true}
      />

    </div>
  )
}
