'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, FileText, Plus } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { notasAclaratoriasApi } from '@/features/hce/lib/api'
import type { HistoriaClinica, NotaAclaratoria } from '@/features/hce/types/historia'

export function NotasAclaratoriasView({
  historia,
  medicoNombre,
}: {
  historia: HistoriaClinica
  medicoNombre?: string
}) {
  const [notas, setNotas] = useState<NotaAclaratoria[]>([])
  const [texto, setTexto] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!historia.id) return
    notasAclaratoriasApi.porHistoria(historia.id)
      .then(res => setNotas(res.data))
      .catch(() => setNotas([]))
  }, [historia.id])

  const agregar = async () => {
    if (!historia.id) return
    if (!texto.trim()) {
      toast.error('Escribe la nota aclaratoria')
      return
    }
    setSaving(true)
    try {
      const res = await notasAclaratoriasApi.crear({
        historiaId: historia.id,
        texto: texto.trim(),
        medicoNombre: medicoNombre || '',
      })
      setNotas(prev => [res.data, ...prev])
      setTexto('')
      toast.success('Nota aclaratoria agregada')
    } catch {
      toast.error('No se pudo guardar la nota')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '28px 24px' }}>
        <div style={{ marginBottom: 16 }}>
          <Link href="/hce" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--c-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none', marginBottom: 8 }}>
            <ArrowLeft size={16} /> Volver
          </Link>
          <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 18, color: 'var(--c-text)' }}>Notas aclaratorias</div>
          <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>
            Historia cerrada. La historia clinica permanece en solo lectura.
          </div>
        </div>

        <section className="section-card" style={{ marginBottom: 16 }}>
          <div className="section-header">
            <div className="section-header-icon"><FileText size={18} /></div>
            <div className="section-header-title">Identificacion del paciente</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            <Read label="Paciente" value={historia.pacienteNombre || historia.paciente?.nombreCompleto || ''} />
            <Read label="Documento" value={`${historia.pacienteTipoDoc || historia.paciente?.codTipoIdentificacion || ''} ${historia.pacienteNumDoc || historia.paciente?.numIdentificacion || ''}`.trim()} />
            <Read label="Historia" value={historia.numeroHC || ''} />
            <Read label="Fecha nacimiento" value={historia.pacienteFechaNacimiento || historia.paciente?.fechaNacimiento || ''} />
            <Read label="Telefono" value={historia.pacienteTelefono || ''} />
            <Read label="Direccion" value={historia.pacienteDireccion || ''} />
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <div className="section-header-icon"><FileText size={18} /></div>
            <div className="section-header-title">Notas registradas</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
            {notas.map(nota => (
              <div key={nota.id} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                <div style={{ fontSize: 11, color: 'var(--c-muted)', marginBottom: 6, fontWeight: 600 }}>
                  {nota.fecha ? new Date(nota.fecha).toLocaleString('es-CO') : ''} - {nota.medicoNombre || 'Medico'}
                </div>
                <div style={{ fontSize: 13, color: 'var(--c-text)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>{nota.texto}</div>
              </div>
            ))}
            {notas.length === 0 && (
              <div style={{ color: 'var(--c-muted)', fontSize: 13, padding: '18px 0' }}>No hay notas aclaratorias registradas.</div>
            )}
          </div>

          <div className="field-group">
            <label className="field-label">Nueva nota aclaratoria</label>
            <textarea
              className="field-input"
              rows={5}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              placeholder="Escribe la nota aclaratoria..."
              style={{ resize: 'vertical' }}
            />
          </div>
          <button className="btn-primary" onClick={agregar} disabled={saving} style={{ marginTop: 12 }}>
            <Plus size={15} /> {saving ? 'Guardando...' : 'Agregar nota'}
          </button>
        </section>
      </main>
    </div>
  )
}

function Read({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--c-muted)', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: 'var(--c-text)', minHeight: 18 }}>{value || '-'}</div>
    </div>
  )
}
