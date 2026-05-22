'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X, Pill } from 'lucide-react'
import { MEDICAMENTOS, Medicamento } from '@/features/hce/lib/medicamentos'

interface Props {
  value: string
  onChange: (descripcion: string, med?: Medicamento) => void
  placeholder?: string
}

export function BuscadorMedicamento({ value, onChange, placeholder = 'Buscar medicamento...' }: Props) {
  const [query, setQuery] = useState(value || '')
  const [abierto, setAbierto] = useState(false)
  const [resultados, setResultados] = useState<Medicamento[]>([])
  const [seleccionado, setSeleccionado] = useState<Medicamento | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  // Cerrar al hacer clic fuera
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
      onChange(texto)
      return
    }

    const q = texto.toLowerCase()
    const encontrados = MEDICAMENTOS.filter(m =>
      m.medicamento.toLowerCase().includes(q) ||
      m.nombreComercial.toLowerCase().includes(q) ||
      m.laboratorio.toLowerCase().includes(q)
    ).slice(0, 8) // máximo 8 resultados visibles

    setResultados(encontrados)
    setAbierto(encontrados.length > 0)
    onChange(texto)
  }

  const seleccionar = (med: Medicamento) => {
    setSeleccionado(med)
    setQuery(med.medicamento)
    setAbierto(false)
    // Envía el nombre genérico como descripción
    onChange(med.medicamento, med)
  }

  const limpiar = () => {
    setQuery('')
    setSeleccionado(null)
    setResultados([])
    setAbierto(false)
    onChange('')
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>

      {/* Input de búsqueda */}
      <div style={{ position: 'relative' }}>
        <Search size={14} style={{
          position: 'absolute', left: 12, top: '50%',
          transform: 'translateY(-50%)', color: 'var(--c-muted)',
          pointerEvents: 'none',
        }} />
        <input
          className="field-input"
          style={{ paddingLeft: 34, paddingRight: seleccionado ? 34 : 12 }}
          value={query}
          onChange={e => buscar(e.target.value)}
          onFocus={() => query.length >= 2 && resultados.length > 0 && setAbierto(true)}
          placeholder={placeholder}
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

      {/* Chip del medicamento seleccionado */}
      {seleccionado && (
        <div style={{
          marginTop: 8, padding: '8px 12px',
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 8, fontSize: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <Pill size={12} style={{ color: '#16a34a', flexShrink: 0 }} />
            <span style={{ fontWeight: 700, color: '#15803d' }}>{seleccionado.medicamento}</span>
          </div>
          <div style={{ color: '#64748b', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {seleccionado.nombreComercial && (
              <span>Comercial: <strong>{seleccionado.nombreComercial}</strong></span>
            )}
            {seleccionado.laboratorio && (
              <span>Lab: <strong>{seleccionado.laboratorio}</strong></span>
            )}
            {seleccionado.registroInvima && (
              <span style={{ fontSize: 10 }}>{seleccionado.registroInvima}</span>
            )}
          </div>
        </div>
      )}

      {/* Dropdown de resultados */}
      {abierto && resultados.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          background: 'white',
          border: '1.5px solid #e0effe',
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          zIndex: 100,
          marginTop: 4,
          maxHeight: 300,
          overflowY: 'auto',
        }}>
          {resultados.map((med, i) => (
            <button
              key={i}
              onClick={() => seleccionar(med)}
              style={{
                width: '100%', textAlign: 'left',
                padding: '10px 14px',
                background: 'none', border: 'none',
                cursor: 'pointer',
                borderBottom: i < resultados.length - 1 ? '1px solid #f1f5f9' : 'none',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text)', marginBottom: 2 }}>
                {med.medicamento}
              </div>
              <div style={{ fontSize: 11, color: 'var(--c-muted)', display: 'flex', gap: 10 }}>
                {med.nombreComercial && <span>🏷️ {med.nombreComercial}</span>}
                {med.laboratorio && <span>🏭 {med.laboratorio}</span>}
              </div>
            </button>
          ))}
          <div style={{
            padding: '6px 14px', fontSize: 10,
            color: '#94a3b8', borderTop: '1px solid #f1f5f9',
            background: '#f8fafc', borderRadius: '0 0 10px 10px',
          }}>
            {MEDICAMENTOS.length} medicamentos disponibles
          </div>
        </div>
      )}
    </div>
  )
}