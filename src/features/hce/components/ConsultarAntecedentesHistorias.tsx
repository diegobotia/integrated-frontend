'use client'

import { useEffect, useMemo, useState } from 'react'
import { Eye, History, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { antecedentesHistoriasApi } from '@/features/hce/lib/api'

type AntecedenteControl = {
  id?: string
  controlId?: string
  numeroControl?: number
  fechaConsulta?: string
  motivoConsulta?: string
  descripcionDx?: string
  diagnosticoClinico?: string
}

type AntecedenteHistoria = {
  id?: string
  historiaId?: string
  numeroHC?: string
  estado?: string
  fechaApertura?: string
  controles?: AntecedenteControl[]
}

export function ConsultarAntecedentesHistorias({
  documentoInicial,
}: {
  documentoInicial?: string
}) {
  const [historias, setHistorias] = useState<AntecedenteHistoria[]>([])
  const [loading, setLoading] = useState(false)
  const [buscado, setBuscado] = useState(false)
  const [historiaSeleccionada, setHistoriaSeleccionada] = useState<AntecedenteHistoria | null>(null)

  useEffect(() => {
    const doc = documentoInicial?.trim()
    if (!doc) return

    setLoading(true)
    setBuscado(true)
    antecedentesHistoriasApi.getAntecedentesHistoriasPorDocumento(doc)
      .then(res => setHistorias(res.data || []))
      .catch(() => {
        toast.error('No se pudieron consultar los antecedentes')
        setHistorias([])
      })
      .finally(() => setLoading(false))
  }, [documentoInicial])

  const totalControles = useMemo(
    () => historias.reduce((sum, historia) => sum + (historia.controles?.length || 0), 0),
    [historias]
  )

  if (!documentoInicial?.trim()) return null

  return (
    <div style={{ marginTop: 16, border: '1px solid #dbeafe', borderRadius: 8, background: '#ffffff', padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <History size={16} color="#2563eb" />
        <strong style={{ fontSize: 13, color: '#1e293b' }}>Antecedentes de historias clinicas</strong>
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: '#64748b' }}>
        {loading ? 'Consultando...' : buscado ? `${historias.length} historia(s), ${totalControles} control(es)` : ''}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10, maxHeight: 360, overflow: 'auto' }}>
        {historias.map(historia => {
          const historiaId = historia.historiaId || historia.id
          return (
            <div key={historiaId} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 12, color: '#0f172a' }}>
                    HC {historia.numeroHC || historiaId}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    {formatDate(historia.fechaApertura)} - {historia.estado || 'Sin estado'}
                  </div>
                </div>
                {historiaId && (
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={() => setHistoriaSeleccionada(historia)}
                  >
                    <Eye size={13} /> Ver
                  </button>
                )}
              </div>

              {(historia.controles || []).map(controlItem => (
                <div key={controlItem.controlId || controlItem.id} style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #edf2f7' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                    Control {controlItem.numeroControl || ''} - {formatDate(controlItem.fechaConsulta)}
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                    {controlItem.descripcionDx || controlItem.diagnosticoClinico || controlItem.motivoConsulta || 'Sin diagnostico/resumen'}
                  </div>
                </div>
              ))}
            </div>
          )
        })}

        {buscado && !loading && historias.length === 0 && (
          <div style={{ textAlign: 'center', color: '#64748b', padding: 16, border: '1px dashed #cbd5e1', borderRadius: 8 }}>
            No se encontraron antecedentes para el documento.
          </div>
        )}
      </div>

      {historiaSeleccionada && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ width: 'min(760px, 100%)', maxHeight: '88vh', overflow: 'auto', background: 'white', borderRadius: 8, padding: 18, boxShadow: '0 18px 60px rgba(15, 23, 42, 0.28)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 12 }}>
              <div>
                <strong style={{ display: 'block', color: '#0f172a' }}>Historia clinica</strong>
                <span style={{ fontSize: 12, color: '#64748b' }}>HC {historiaSeleccionada.numeroHC || historiaSeleccionada.historiaId || historiaSeleccionada.id}</span>
              </div>
              <button className="btn-secondary" type="button" onClick={() => setHistoriaSeleccionada(null)}>
                <X size={14} />
              </button>
            </div>

            <Detail label="Fecha de apertura" value={formatDate(historiaSeleccionada.fechaApertura)} />
            <Detail label="Estado" value={historiaSeleccionada.estado} />

            <div style={{ marginTop: 14 }}>
              <strong style={{ fontSize: 13, color: '#0f172a' }}>Controles</strong>
              {(historiaSeleccionada.controles || []).length === 0 && (
                <div style={{ marginTop: 8, color: '#64748b', fontSize: 13 }}>Sin controles registrados.</div>
              )}
              {(historiaSeleccionada.controles || []).map(control => (
                <div key={control.controlId || control.id} style={{ marginTop: 8, padding: 10, border: '1px solid #e2e8f0', borderRadius: 8 }}>
                  <Detail label="Control" value={`${control.numeroControl || ''}`.trim() || 'Sin numero'} />
                  <Detail label="Fecha" value={formatDate(control.fechaConsulta)} />
                  <Detail label="Diagnostico" value={control.descripcionDx || control.diagnosticoClinico} />
                  <Detail label="Motivo / resumen" value={control.motivoConsulta} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#64748b', fontWeight: 800 }}>{label}</div>
      <div style={{ fontSize: 13, color: '#1e293b', whiteSpace: 'pre-wrap' }}>{value}</div>
    </div>
  )
}

function formatDate(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })
}
