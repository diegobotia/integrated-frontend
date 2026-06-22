'use client'

import { useEffect, useMemo, useState } from 'react'
import { Download, Eye, FileText, Save, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { Field } from '@/features/hce/components/Field'
import { planesCaserosApi } from '@/features/hce/lib/api'
import type { PlanCaseroAsignado, PlanCaseroPdf } from '@/features/hce/types/historia'

export function SectionPlanCasero({
  controlId,
  pacienteId,
  profesionalNombre,
  asignados,
  onChange,
}: {
  controlId?: string
  pacienteId?: string
  profesionalNombre?: string
  asignados: PlanCaseroAsignado[]
  onChange: (items: PlanCaseroAsignado[]) => void
}) {
  const [pdfs, setPdfs] = useState<PlanCaseroPdf[]>([])
  const [archivoPdf, setArchivoPdf] = useState('')
  const [medioEntrega, setMedioEntrega] = useState('IMPRESO')
  const [destinatario, setDestinatario] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    planesCaserosApi.listarPdfs()
      .then(res => setPdfs(res.data))
      .catch(() => {
        setPdfs([])
        toast.error('No se pudieron cargar los PDFs de fisioterapia')
      })
  }, [])

  useEffect(() => {
    if (!controlId) return
    planesCaserosApi.asignadosPorControl(controlId)
      .then(res => onChange(res.data))
      .catch(() => undefined)
  }, [controlId])

  const selectedPdf = useMemo(
    () => pdfs.find(pdf => pdf.archivo === archivoPdf),
    [pdfs, archivoPdf]
  )

  const limpiar = () => {
    setArchivoPdf('')
    setMedioEntrega('IMPRESO')
    setDestinatario('')
    setObservaciones('')
  }

  const abrirPdf = (archivo?: string) => {
    if (!archivo) {
      toast.error('Selecciona un PDF')
      return
    }
    window.open(planesCaserosApi.pdfArchivoUrl(archivo), '_blank', 'noopener,noreferrer')
  }

  const abrirPdfAsignado = (item: PlanCaseroAsignado) => {
    if (item.archivoPdf) {
      abrirPdf(item.archivoPdf)
      return
    }
    if (item.id) {
      window.open(planesCaserosApi.pdfUrl(item.id), '_blank', 'noopener,noreferrer')
      return
    }
    toast('El PDF quedara disponible al grabar la historia.')
  }

  const abrirWhatsApp = () => {
    if (!selectedPdf || medioEntrega !== 'WHATSAPP') return
    const digits = destinatario.replace(/\D/g, '')
    if (!digits) {
      toast.error('Ingresa el telefono de destino')
      return
    }
    const phone = digits.startsWith('57') ? digits : `57${digits}`
    const text = encodeURIComponent(`Hola, te compartimos el plan casero: ${selectedPdf.nombre}.`)
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  const asignar = async () => {
    if (!selectedPdf) {
      toast.error('Selecciona un PDF de plan casero')
      return
    }

    const payload: PlanCaseroAsignado = {
      controlId,
      pacienteId,
      profesionalNombre,
      archivoPdf: selectedPdf.archivo,
      nombrePlan: selectedPdf.nombre,
      medioEntrega,
      destinatario,
      observaciones,
      estado: 'ENTREGADO',
    }

    if (!controlId) {
      onChange([{ ...payload }, ...asignados])
      limpiar()
      toast('El plan casero se asignara al grabar la historia.')
      return
    }

    setLoading(true)
    try {
      const res = await planesCaserosApi.asignarPdf(payload)
      onChange([res.data, ...asignados])
      limpiar()
      toast.success('Plan casero asignado')
    } catch {
      toast.error('No se pudo asignar el plan casero')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="section-header">
        <div className="section-header-icon"><FileText size={18} /></div>
        <div className="section-header-title">Plan Casero</div>
      </div>

      <div style={{ border: '1.5px solid var(--c-border)', borderRadius: 8, padding: 16, background: '#f8fafc', marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <div className="field-group">
            <label className="field-label">PDF de fisioterapia</label>
            <select className="field-input" value={archivoPdf} onChange={e => setArchivoPdf(e.target.value)}>
              <option value="">Seleccionar PDF...</option>
              {pdfs.map(pdf => (
                <option key={pdf.archivo} value={pdf.archivo}>{pdf.nombre}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Medio de entrega</label>
            <select className="field-input" value={medioEntrega} onChange={e => setMedioEntrega(e.target.value)}>
              <option value="IMPRESO">Impreso</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="CORREO">Correo</option>
              <option value="OTRO">Otro</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <Field label="Destinatario" value={destinatario} onChange={setDestinatario} placeholder="Telefono, correo o nombre" />
          <Field label="Observaciones" value={observaciones} onChange={setObservaciones} placeholder="Indicaciones particulares para el paciente" />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className="btn-secondary" type="button" onClick={() => abrirPdf(selectedPdf?.archivo)} disabled={!selectedPdf}>
            <Eye size={15} /> Ver PDF
          </button>
          <button className="btn-secondary" type="button" onClick={() => abrirPdf(selectedPdf?.archivo)} disabled={!selectedPdf}>
            <Download size={15} /> Descargar / Abrir
          </button>
          {medioEntrega === 'WHATSAPP' && (
            <button className="btn-secondary" type="button" onClick={abrirWhatsApp} disabled={!selectedPdf}>
              <Send size={15} /> WhatsApp
            </button>
          )}
          <button className="btn-primary" type="button" onClick={asignar} disabled={loading || !selectedPdf}>
            <Save size={15} /> Asignar
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {asignados.map((item, idx) => (
          <div key={item.id || `${item.archivoPdf || item.planId}-${idx}`} style={{ border: '1px solid #e0effe', borderRadius: 8, padding: 12, background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#1a2234' }}>
                  {item.nombrePlan || item.plan?.nombre || 'Plan casero'}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  {[item.archivoPdf, item.medioEntrega, item.destinatario].filter(Boolean).join(' · ')}
                </div>
                {item.observaciones && <div style={{ fontSize: 12, marginTop: 6 }}>{item.observaciones}</div>}
              </div>
              <button className="btn-secondary" type="button" onClick={() => abrirPdfAsignado(item)}>
                <Download size={14} /> PDF
              </button>
            </div>
          </div>
        ))}
        {asignados.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0', color: 'var(--c-muted)', background: 'white', borderRadius: 8, border: '1.5px dashed #e0effe' }}>
            No hay planes caseros asignados
          </div>
        )}
      </div>
    </div>
  )
}
