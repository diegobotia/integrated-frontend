'use client'

import { useEffect, useRef, useState } from 'react'
import { insumoApi } from '@/features/hce/lib/api'

export interface InsumoCatalogo {
  id: string
  nombre: string
  descripcion?: string
}

interface Props {
  value: string
  onChange: (nombre: string, insumo?: InsumoCatalogo) => void
}

export function BuscadorInsumo({ value, onChange }: Props) {
  const [query, setQuery] = useState(value || '')
  const [resultados, setResultados] = useState<InsumoCatalogo[]>([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setQuery(value || '') }, [value])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const buscar = async (q: string) => {
    try {
      setCargando(true)
      const res = await insumoApi.buscar(q)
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

  const handleSelect = (item: InsumoCatalogo) => {
    setQuery(item.nombre)
    onChange(item.nombre, item)
    setAbierto(false)
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <input
        className="field-input"
        value={query}
        onChange={handleChange}
        onFocus={() => buscar(query)}
        placeholder="Buscar insumo..."
      />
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
          {resultados.map(item => (
            <button key={item.id} onClick={() => handleSelect(item)}
              style={{
                width: '100%', textAlign: 'left', border: 'none',
                padding: '8px 14px', cursor: 'pointer',
                borderBottom: '1px solid #f0f7ff', transition: 'background 0.1s',
                background: 'none',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f0f7ff')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2234' }}>{item.nombre}</div>
              {item.descripcion && <div style={{ fontSize: 10, color: '#94a3b8' }}>{item.descripcion}</div>}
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
