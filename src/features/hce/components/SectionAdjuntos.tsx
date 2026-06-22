'use client'

import { useEffect, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { Field } from '@/features/hce/components/Field'
import { adjuntosApi } from '@/features/hce/lib/api'
import type { AdjuntoClinico } from '@/features/hce/types/historia'

const TIPOS = [
  'RESULTADO_EXAMEN', 'AUTORIZACION', 'CONSENTIMIENTO', 'PLAN_CASERO',
  'INCAPACIDAD', 'FORMULA', 'IMAGEN_DIAGNOSTICA', 'SOPORTE_ARL', 'FIRMA', 'OTRO',
]

export function SectionAdjuntos({
  historiaId,
  controlId,
  subidoPor,
}: {
  historiaId?: string
  controlId?: string
  subidoPor?: string
}) {
  const [items, setItems] = useState<AdjuntoClinico[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [tipo, setTipo] = useState('OTRO')
  const [observacion, setObservacion] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (controlId) {
      adjuntosApi.porControl(controlId).then(res => setItems(res.data)).catch(() => undefined)
    } else if (historiaId) {
      adjuntosApi.porHistoria(historiaId).then(res => setItems(res.data)).catch(() => undefined)
    }
  }, [historiaId, controlId])

  const subir = async () => {
    if (!file) {
      toast.error('Selecciona un archivo')
      return
    }
    if (!historiaId && !controlId) {
      toast('Guarda la historia para habilitar la carga de adjuntos.')
      return
    }
    setUploading(true)
    try {
      const res = await adjuntosApi.upload({ file, historiaId, controlId, tipo, observacion, subidoPor })
      setItems([res.data, ...items])
      setFile(null)
      setObservacion('')
      toast.success('Adjunto cargado')
    } catch {
      toast.error('No se pudo cargar el adjunto')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div className="section-header">
        <div className="section-header-icon"><Upload size={18} /></div>
        <div className="section-header-title">Adjuntos Clinicos</div>
      </div>

      <div style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc', marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 12 }}>
          <div className="field-group">
            <label className="field-label">Archivo</label>
            <input className="field-input" type="file" onChange={e => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="field-group">
            <label className="field-label">Tipo</label>
            <select className="field-input" value={tipo} onChange={e => setTipo(e.target.value)}>
              {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <Field label="Observacion" value={observacion} onChange={setObservacion} placeholder="Descripcion breve del soporte" />
        </div>
        <button className="btn-secondary" onClick={subir} disabled={uploading}><Upload size={15} /> {uploading ? 'Subiendo...' : 'Subir adjunto'}</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #e0effe', borderRadius: 8, padding: 12, background: 'white' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13 }}>{item.nombreArchivo}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>{item.tipo}{item.observacion ? ` · ${item.observacion}` : ''}</div>
            </div>
            <a className="btn-secondary" href={adjuntosApi.descargarUrl(item.id)} target="_blank" rel="noreferrer"><Download size={14} /> Descargar</a>
          </div>
        ))}
        {items.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--c-muted)', background: 'white', borderRadius: 10, border: '1.5px dashed #e0effe' }}>
            No hay adjuntos clinicos
          </div>
        )}
      </div>
    </div>
  )
}
