// Hook para cargar el SDK de Wacom en el cliente
import { useEffect, useState } from 'react'

export interface WacomSdkState {
  isLoaded: boolean
  error: boolean
  message: string
  isMock: boolean
}

interface UseWacomSdkProps {
  useMock?: boolean
}

export function useWacomSdk({ useMock = false }: UseWacomSdkProps = {}) {
  const [state, setState] = useState<WacomSdkState>({
    isLoaded: false,
    error: false,
    message: 'Inicializando...',
    isMock: useMock,
  })

  useEffect(() => {
    setState((prev) => ({ ...prev, isMock: useMock }))
  }, [useMock])

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (useMock) {
      setState({
        isLoaded: true,
        error: false,
        message: 'Modo Simulador de SDK Activo (Mock)',
        isMock: true,
      })
      return
    }

    // Evitar recargar si ya están disponibles en window
    if ((window as any).WacomGSS && (window as any).Q) {
      setState({
        isLoaded: true,
        error: false,
        message: 'SDK de Wacom cargado (existente)',
        isMock: false,
      })
      return
    }

    const loadScript = (src: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        // Verificar si el script ya existe en el DOM
        const existingScript = document.querySelector(`script[src="${src}"]`)
        if (existingScript) {
          resolve()
          return
        }

        const script = document.createElement('script')
        script.src = src
        script.async = true
        script.onload = () => resolve()
        script.onerror = () => reject(new Error(`Error cargando el script: ${src}`))
        document.body.appendChild(script)
      })
    }

    const loadSdk = async () => {
      try {
        setState({
          isLoaded: false,
          error: false,
          message: 'Cargando dependencias de Wacom (q.js)...',
          isMock: false,
        })
        // q.js debe cargarse PRIMERO porque wgssStuSdk depende de él
        await loadScript('/wacom/q.js')

        setState({
          isLoaded: false,
          error: false,
          message: 'Cargando Wacom Stu SDK (wgssStuSdk.js)...',
          isMock: false,
        })
        await loadScript('/wacom/wgssStuSdk.js')

        setState({
          isLoaded: true,
          error: false,
          message: 'SDK de Wacom cargado y listo',
          isMock: false,
        })
      } catch (err) {
        setState({
          isLoaded: false,
          error: true,
          message: 'No se pudieron cargar los scripts del SDK de Wacom. Habilitando firma de contingencia.',
          isMock: false,
        })
      }
    }

    loadSdk()
  }, [useMock])

  return state
}
