'use client'

import { useEffect, useState } from 'react'
import { Eye, History, X } from 'lucide-react'
import { historiaApi } from '@/features/hce/lib/api'
import type { ControlConsulta } from '@/features/hce/types/historia'

export function ConsultasAnterioresPanel({ pacienteId, controlActualId }: { pacienteId?: string; controlActualId?: string }) {
  const [open, setOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<ControlConsulta[]>([])
  const [detalle, setDetalle] = useState<ControlConsulta | null>(null)

  useEffect(() => {
    if (!pacienteId) return
    setLoading(true)
    historiaApi.consultasAnteriores(pacienteId)
      .then(res => setItems(res.data.filter(item => item.id !== controlActualId).slice(0, 20)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [pacienteId, controlActualId])

  return (
    <div style={{ marginTop: 12, background: 'white', border: '1.5px solid #e0effe', borderRadius: 12, overflow: 'hidden' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        border: 0, background: '#f8fafc', padding: '10px 12px', cursor: 'pointer',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 800, color: '#1a2234' }}>
          <History size={14} /> Consultas anteriores
        </span>
        <span style={{ fontSize: 11, color: '#64748b' }}>{items.length}</span>
      </button>
      {open && (
        <div style={{ padding: 10, maxHeight: 260, overflowY: 'auto' }}>
          {!pacienteId && <div style={{ fontSize: 11, color: '#94a3b8' }}>Selecciona un paciente para consultar historial.</div>}
          {loading && <div style={{ fontSize: 11, color: '#64748b' }}>Cargando...</div>}
          {!loading && pacienteId && items.length === 0 && <div style={{ fontSize: 11, color: '#94a3b8' }}>Sin consultas anteriores.</div>}
          {items.map(item => (
            <div key={item.id} style={{ borderBottom: '1px solid #edf2f7', padding: '8px 0' }}>
              <div style={{ fontSize: 10, color: '#64748b' }}>{item.fechaConsulta ? new Date(item.fechaConsulta).toLocaleDateString('es-CO') : ''} · {item.tipoAtencion || 'CONSULTA'}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#1a2234' }}>{item.codigoDx} {item.descripcionDx}</div>
              <div style={{ fontSize: 10, color: '#64748b', lineHeight: 1.4 }}>{item.motivoConsulta?.slice(0, 80)}</div>
              <button onClick={() => setDetalle(item)} style={{
                marginTop: 6, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1d4ed8',
                borderRadius: 6, fontSize: 11, fontWeight: 700, padding: '4px 8px', display: 'inline-flex', gap: 5, alignItems: 'center',
              }}>
                <Eye size={12} /> Ver detalle
              </button>
            </div>
          ))}
        </div>
      )}
      {detalle && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: 'min(760px, 100%)', maxHeight: '85vh', overflow: 'auto', background: 'white', borderRadius: 10, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 800, color: '#1a2234' }}>Detalle de consulta anterior</div>
              <button className="btn-secondary" onClick={() => setDetalle(null)}><X size={14} /></button>
            </div>
            {[
              ['Fecha', detalle.fechaConsulta ? new Date(detalle.fechaConsulta).toLocaleString('es-CO') : ''],
              ['Tipo', detalle.tipoAtencion || 'CONSULTA'],
              ['Profesional', detalle.medicoNombre || ''],
              ['Motivo', detalle.motivoConsulta || ''],
              ['Enfermedad actual', detalle.enfermedadActual || ''],
              ['Diagnostico', `${detalle.codigoDx || ''} ${detalle.descripcionDx || ''}`.trim()],
              ['Analisis y plan', detalle.analisisPlan || ''],
              ['Procedimiento', detalle.descripcionProcedimiento || ''],
              ['Complicaciones', detalle.complicaciones || ''],
            ].map(([label, value]) => value ? (
              <div key={label} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#0072c8', textTransform: 'uppercase' }}>{label}</div>
                <div style={{ fontSize: 13, color: '#1a2234', whiteSpace: 'pre-wrap' }}>{value}</div>
              </div>
            ) : null)}
          </div>
        </div>
      )}
    </div>
  )
}
