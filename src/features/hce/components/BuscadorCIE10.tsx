'use client'
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { tokenStorage } from '@/shared/services/httpClient'

interface CodigoCIE10 {
  codigo: string
  descripcion: string
}

interface Props {
  codigoValue: string
  descripcionValue: string
  onSelect: (codigo: string, descripcion: string) => void
}

const API_URL = process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'

export function BuscadorCIE10({ codigoValue, descripcionValue, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState<CodigoCIE10[]>([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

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
      const res = await axios.get(`${API_URL}/api/cie10`, {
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
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => buscar(val), 300)
  }

  const handleSelect = (item: CodigoCIE10) => {
    onSelect(item.codigo, item.descripcion)
    setQuery('')
    setAbierto(false)
  }

  return (
    <div ref={wrapperRef} style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 8 }}>
        <div className="field-group">
          <label className="field-label">Código CIE-10</label>
          <input className="field-input" readOnly value={codigoValue}
            placeholder="Seleccione..." style={{ background: '#f8fafc' }} />
        </div>
        <div className="field-group">
          <label className="field-label">Descripción Diagnóstico</label>
          <input className="field-input" readOnly value={descripcionValue}
            placeholder="Seleccione desde el buscador..." style={{ background: '#f8fafc' }} />
        </div>
      </div>

      <div className="field-group" style={{ position: 'relative' }}>
        <label className="field-label">Buscar diagnóstico</label>
        <input className="field-input" value={query} onChange={handleChange}
          onFocus={() => buscar(query)}
          placeholder="Escribe código o descripción (ej: M54, dorsalgia...)" />
        {cargando && (
          <div style={{ position: 'absolute', right: 12, top: 34, fontSize: 11, color: '#94a3b8' }}>
            Buscando...
          </div>
        )}
        {abierto && resultados.length > 0 && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
            background: 'white', border: '1.5px solid #e0effe', borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,114,200,0.12)', maxHeight: 260, overflowY: 'auto'
          }}>
            {resultados.map(item => (
              <button key={item.codigo} onClick={() => handleSelect(item)}
                style={{
                  width: '100%', textAlign: 'left', background: 'none', border: 'none',
                  padding: '8px 14px', cursor: 'pointer', display: 'flex', gap: 10,
                  borderBottom: '1px solid #f0f7ff', transition: 'background 0.1s'
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f0f7ff')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                <span style={{ fontWeight: 700, fontSize: 12, color: '#0072c8',
                  minWidth: 48, flexShrink: 0 }}>{item.codigo}</span>
                <span style={{ fontSize: 12, color: '#1a2234' }}>{item.descripcion}</span>
              </button>
            ))}
          </div>
        )}
        {abierto && resultados.length === 0 && !cargando && query.length > 0 && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
            background: 'white', border: '1.5px solid #e0effe', borderRadius: 8,
            padding: '12px 14px', fontSize: 12, color: '#94a3b8'
          }}>
            No se encontraron resultados para "{query}"
          </div>
        )}
      </div>
    </div>
  )
}