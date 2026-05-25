'use client'
import { useState, useEffect, useRef } from 'react'
import { tokenStorage } from '@/shared/services/httpClient'

export interface Medicamento {
  nombre_generico: string
  nombre_comercial: string
  registro_invima: string
  laboratorio: string
}

interface Props {
  value: string
  onChange: (descripcion: string, medicamento?: Medicamento) => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

async function fetchMedicamentos(q: string): Promise<Medicamento[]> {
  const token = tokenStorage.get()
  const res = await fetch(`${API_URL}/api/medicamentos?q=${encodeURIComponent(q)}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  if (!res.ok) return []
  return res.json()
}

export function BuscadorMedicamento({ value, onChange }: Props) {
  const [query, setQuery] = useState(value || '')
  const [resultados, setResultados] = useState<Medicamento[]>([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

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
    setCargando(true)
    const data = await fetchMedicamentos(q)
    setResultados(data)
    setAbierto(true)
    setCargando(false)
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
      <input className="field-input" value={query} onChange={handleChange}
        onFocus={() => buscar(query)}
        placeholder="Buscar medicamento por nombre genérico o comercial..." />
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
          {resultados.map((item, i) => (
            <button key={i} onClick={() => handleSelect(item)}
              style={{
                width: '100%', textAlign: 'left', background: 'none', border: 'none',
                padding: '8px 14px', cursor: 'pointer', borderBottom: '1px solid #f0f7ff',
                transition: 'background 0.1s'
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f0f7ff')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2234' }}>
                {item.nombre_generico}
              </div>
              {item.nombre_comercial && (
                <div style={{ fontSize: 11, color: '#0072c8' }}>{item.nombre_comercial}</div>
              )}
              {item.laboratorio && (
                <div style={{ fontSize: 10, color: '#94a3b8' }}>{item.laboratorio}</div>
              )}
            </button>
          ))}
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