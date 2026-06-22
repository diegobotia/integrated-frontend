'use client'

import { Trash2 } from 'lucide-react'
import { BuscadorCIE10 } from '@/features/hce/components/BuscadorCIE10'
import type { DiagnosticoItem } from '@/features/hce/types/historia'

interface Props {
  diagnosticos: DiagnosticoItem[]
  onChange: (diagnosticos: DiagnosticoItem[]) => void
}

function normalizar(lista: DiagnosticoItem[]): DiagnosticoItem[] {
  return lista.map((item, index) => ({
    ...item,
    esPrincipal: index === 0,
    orden: index,
  }))
}

export function DiagnosticosMultiples({ diagnosticos, onChange }: Props) {
  const lista = normalizar(diagnosticos || [])
  const principal = lista[0]

  const agregar = (codigo: string, descripcion: string) => {
    const existe = lista.some(item => item.codigo === codigo)
    if (existe) return
    onChange(normalizar([...lista, { codigo, descripcion, esPrincipal: lista.length === 0 }]))
  }

  const eliminar = (index: number) => {
    onChange(normalizar(lista.filter((_, i) => i !== index)))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <BuscadorCIE10
        codigoValue={principal?.codigo || ''}
        descripcionValue={principal?.descripcion || ''}
        onSelect={agregar}
      />

      {lista.length > 0 && (
        <div style={{ border: '1.5px solid #e0effe', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
          {lista.map((dx, index) => (
            <div key={`${dx.codigo}-${index}`} style={{
              display: 'grid',
              gridTemplateColumns: '96px 1fr 120px 36px',
              gap: 10,
              alignItems: 'center',
              padding: '9px 12px',
              borderBottom: index < lista.length - 1 ? '1px solid #f0f7ff' : 'none',
            }}>
              <strong style={{ color: '#0072c8', fontSize: 12 }}>{dx.codigo}</strong>
              <span style={{ fontSize: 12, color: '#1a2234' }}>{dx.descripcion}</span>
              <span style={{
                fontSize: 10,
                fontWeight: 800,
                color: index === 0 ? '#15803d' : '#64748b',
                textTransform: 'uppercase',
              }}>
                {index === 0 ? 'Principal' : 'Relacionado'}
              </span>
              <button
                type="button"
                className="btn-danger"
                onClick={() => eliminar(index)}
                aria-label="Eliminar diagnostico"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
