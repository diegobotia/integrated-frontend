'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X, FlaskConical } from 'lucide-react'
import { CODIGOS_CIE10, CodigoCIE10 } from '@/features/hce/lib/cie10'

interface Props {
  codigoValue: string
  descripcionValue: string
  onSelect: (codigo: string, descripcion: string) => void
}

export function BuscadorCIE10({ codigoValue, descripcionValue, onSelect }: Props) {
  const [query, setQuery] = useState(
    codigoValue && descripcionValue ? `${codigoValue} - ${descripcionValue}` : codigoValue || descripcionValue || ''
  )
  const [abierto, setAbierto] = useState(false)
  const [resultados, setResultados] = useState<CodigoCIE10[]>([])
  const [seleccionado, setSeleccionado] = useState<CodigoCIE10 | null>(
    codigoValue ? { codigo: codigoValue, descripcion: descripcionValue } : null
  )
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const buscar = (texto: string) => {
    setQuery(texto)
    setSeleccionado(null)

    if (texto.length < 2) {
      setResultados([])
      setAbierto(false)
      onSelect('', '')
      return
    }

    const q = texto.toLowerCase()
    const encontrados = CODIGOS_CIE10.filter(c =>
      c.codigo.toLowerCase().includes(q) ||
      c.descripcion.toLowerCase().includes(q)
    ).slice(0, 10)

    setResultados(encontrados)
    setAbierto(encontrados.length > 0)
  }

  const seleccionar = (cod: CodigoCIE10) => {
    setSeleccionado(cod)
    setQuery(`${cod.codigo} - ${cod.descripcion}`)
    setAbierto(false)
    onSelect(cod.codigo, cod.descripcion)
  }

  const limpiar = () => {
    setQuery('')
    setSeleccionado(null)
    setResultados([])
    setAbierto(false)
    onSelect('', '')
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div className="field-group" style={{ marginBottom: 0 }}>
        <label className="field-label">Código DX (CIE-10)</label>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{
            position: 'absolute', left: 12, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--c-muted)',
            pointerEvents: 'none',
          }} />
          <input
            className="field-input"
            style={{ paddingLeft: 34, paddingRight: 34 }}
            value={query}
            onChange={e => buscar(e.target.value)}
            onFocus={() => query.length >= 2 && resultados.length > 0 && setAbierto(true)}
            placeholder="Buscar por código (S93) o diagnóstico (esguince)..."
          />
          {query && (
            <button
              onClick={limpiar}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)',
                background: 'none', border: 'none',
                cursor: 'pointer', color: 'var(--c-muted)',
                display: 'flex', alignItems: 'center',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Chip del diagnóstico seleccionado */}
      {seleccionado && (
        <div style={{
          marginTop: 8, padding: '8px 12px',
          background: '#eff6ff', border: '1px solid #bfdbfe',
          borderRadius: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={13} style={{ color: '#1d4ed8', flexShrink: 0 }} />
            <span style={{
              fontSize: 12, fontWeight: 800,
              color: '#1d4ed8', fontFamily: 'monospace',
              background: '#dbeafe', padding: '1px 8px',
              borderRadius: 4,
            }}>
              {seleccionado.codigo}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1e3a5f' }}>
              {seleccionado.descripcion}
            </span>
          </div>
        </div>
      )}

      {/* Dropdown */}
      {abierto && resultados.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          background: 'white',
          border: '1.5px solid #bfdbfe',
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
          zIndex: 100,
          marginTop: 4,
          maxHeight: 320,
          overflowY: 'auto',
        }}>
          {resultados.map((cod, i) => (
            <button
              key={i}
              onClick={() => seleccionar(cod)}
              style={{
                width: '100%', textAlign: 'left',
                padding: '10px 14px',
                background: 'none', border: 'none',
                cursor: 'pointer',
                borderBottom: i < resultados.length - 1 ? '1px solid #f1f5f9' : 'none',
                display: 'flex', alignItems: 'center', gap: 12,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f0f7ff')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              {/* Badge del código */}
              <span style={{
                fontSize: 11, fontWeight: 800,
                color: '#1d4ed8', fontFamily: 'monospace',
                background: '#dbeafe', padding: '2px 8px',
                borderRadius: 4, flexShrink: 0,
                minWidth: 52, textAlign: 'center',
              }}>
                {cod.codigo}
              </span>
              {/* Descripción */}
              <span style={{ fontSize: 13, color: 'var(--c-text)' }}>
                {cod.descripcion}
              </span>
            </button>
          ))}
          <div style={{
            padding: '6px 14px', fontSize: 10,
            color: '#94a3b8', borderTop: '1px solid #f1f5f9',
            background: '#f8fafc', borderRadius: '0 0 10px 10px',
          }}>
            {CODIGOS_CIE10.length} códigos CIE-10 disponibles
          </div>
        </div>
      )}
    </div>
  )
}