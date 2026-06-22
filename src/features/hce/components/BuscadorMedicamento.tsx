'use client'
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { tokenStorage } from '@/shared/services/httpClient'
import { AlertTriangle } from 'lucide-react'

export interface Medicamento {
  nombre_generico: string
  nombre_comercial: string
  registro_invima: string
  laboratorio: string
}

interface Props {
  value: string
  onChange: (descripcion: string, medicamento?: Medicamento) => void
  verificarAlergia?: (nombre: string) => string | null
}

const API_URL = process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'

export function BuscadorMedicamento({ value, onChange, verificarAlergia }: Props) {
  const [query, setQuery] = useState(value || '')
  const [resultados, setResultados] = useState<Medicamento[]>([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const alergiaActual = verificarAlergia && value ? verificarAlergia(value) : null

  useEffect(() => { setQuery(value || '') }, [value])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setAbierto(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const buscar = async (q: string) => {
    try {
      setCargando(true)
      const token = tokenStorage.get()
      const res = await axios.get(`${API_URL}/api/medicamentos`, {
        params: { q },
        headers: { Authorization: `Bearer ${token}` }
      })
      setResultados(res.data)
      setAbierto(true)
    } catch {
      setResultados([])
    } finally {
      setCargando(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    onChange(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => buscar(val), 300)
  }

  const handleSelect = (item: Medicamento) => {
    const texto = item.nombre_generico +
      (item.nombre_comercial ? ` (${item.nombre_comercial})` : '')
    setQuery(texto)
    onChange(texto, item)
    setAbierto(false)
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <input
        className="field-input"
        value={query}
        onChange={handleChange}
        onFocus={() => buscar(query)}
        placeholder="Buscar medicamento por nombre genérico o comercial..."
        style={alergiaActual ? { borderColor: '#ef4444', background: '#fef2f2' } : {}}
      />

      {alergiaActual && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 8,
          background: '#fef2f2', border: '1.5px solid #fca5a5',
          borderRadius: 8, padding: '8px 12px', marginTop: 6,
          fontSize: 12, color: '#dc2626',
        }}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>⚠ ALERGIA REGISTRADA</strong>
            <div style={{ marginTop: 2, fontWeight: 400 }}>
              Este medicamento contiene <strong>{alergiaActual}</strong>, al cual el paciente
              tiene alergia registrada. Verifique antes de formular.
            </div>
          </div>
        </div>
      )}

      {cargando && (
        <div style={{ position: 'absolute', right: 12, top: 10, fontSize: 11, color: '#94a3b8' }}>
          Buscando...
        </div>
      )}

      {abierto && resultados.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          background: 'white', border: '1.5px solid #e0effe', borderRadius: 8,
          boxShadow: '0 4px 16px rgba(0,114,200,0.12)', maxHeight: 260, overflowY: 'auto'
        }}>
          {resultados.map((item, i) => {
            const alergia = verificarAlergia ? verificarAlergia(item.nombre_generico) : null
            return (
              <button key={i} onClick={() => handleSelect(item)}
                style={{
                  width: '100%', textAlign: 'left', border: 'none',
                  padding: '8px 14px', cursor: 'pointer',
                  borderBottom: '1px solid #f0f7ff', transition: 'background 0.1s',
                  background: alergia ? '#fef2f2' : 'none',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = alergia ? '#fee2e2' : '#f0f7ff')}
                onMouseLeave={e => (e.currentTarget.style.background = alergia ? '#fef2f2' : 'none')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {alergia && <AlertTriangle size={12} style={{ color: '#dc2626', flexShrink: 0 }} />}
                  <div style={{ fontSize: 12, fontWeight: 600, color: alergia ? '#dc2626' : '#1a2234' }}>
                    {item.nombre_generico}
                    {alergia && <span style={{ fontSize: 10, marginLeft: 6, fontWeight: 400 }}>— ALÉRGENO: {alergia}</span>}
                  </div>
                </div>
                {item.nombre_comercial && (
                  <div style={{ fontSize: 11, color: alergia ? '#ef4444' : '#0072c8' }}>{item.nombre_comercial}</div>
                )}
                {item.registro_invima && (
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Reg. INVIMA: {item.registro_invima}</div>
                )}
                {item.laboratorio && (
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>{item.laboratorio}</div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {abierto && resultados.length === 0 && !cargando && query.length > 1 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          background: 'white', border: '1.5px solid #e0effe', borderRadius: 8,
          padding: '12px 14px', fontSize: 12, color: '#94a3b8'
        }}>
          No se encontraron resultados para "{query}"
        </div>
      )}
    </div>
  )
}