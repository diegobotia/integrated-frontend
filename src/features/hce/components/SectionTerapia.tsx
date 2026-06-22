'use client'

import { useEffect } from 'react'
import { Activity, Plus, Printer, Save, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Field } from '@/features/hce/components/Field'
import { terapiaApi } from '@/features/hce/lib/api'
import type { EvolucionTerapiaItem, HistoriaClinica, TipoAtencion } from '@/features/hce/types/historia'

const today = () => new Date().toISOString().slice(0, 10)

const empty = (tipoAtencion: TipoAtencion, diagnosticoPrincipal?: string): EvolucionTerapiaItem => ({
  tipo: tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'OCUPACIONAL' : 'FISICA',
  fecha: today(),
  diagnostico: diagnosticoPrincipal || '',
  queSeHizo: '',
  percepcionPaciente: '',
  percepcionTerapeuta: '',
})

const esc = (value?: string | number) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

export function SectionTerapia({
  tipoAtencion,
  value,
  onChange,
  controlId,
  profesionalNombre,
  profesionalRegistro,
  diagnosticoPrincipal,
  historia,
}: {
  tipoAtencion: TipoAtencion
  value?: EvolucionTerapiaItem[]
  onChange: (value: EvolucionTerapiaItem[]) => void
  controlId?: string
  profesionalNombre?: string
  profesionalRegistro?: string
  diagnosticoPrincipal?: string
  historia?: HistoriaClinica
}) {
  const tipo: 'FISICA' | 'OCUPACIONAL' = tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'OCUPACIONAL' : 'FISICA'
  const data = value?.length ? value : [empty(tipoAtencion, diagnosticoPrincipal)]

  useEffect(() => {
    if (!controlId) return
    terapiaApi.getByControl(controlId)
      .then(res => {
        if (res.data.length) onChange(res.data)
      })
      .catch(() => undefined)
  }, [controlId])

  useEffect(() => {
    if (!diagnosticoPrincipal) return
    const updated = data.map(item => item.diagnostico ? item : ({ ...item, diagnostico: diagnosticoPrincipal }))
    if (JSON.stringify(updated) !== JSON.stringify(data)) onChange(updated)
  }, [diagnosticoPrincipal])

  const set = (index: number, field: keyof EvolucionTerapiaItem, val: string) => {
    onChange(data.map((item, i) => i === index ? { ...item, [field]: val } : item))
  }

  const agregar = () => onChange([...data, empty(tipoAtencion, diagnosticoPrincipal)])

  const eliminar = async (index: number) => {
    const item = data[index]
    if (item.id) {
      await terapiaApi.delete(item.id)
      toast.success('Evolucion eliminada')
    }
    const next = data.filter((_, i) => i !== index)
    onChange(next.length ? next : [empty(tipoAtencion, diagnosticoPrincipal)])
  }

  const guardar = async () => {
    if (!controlId) {
      toast('Las evoluciones se guardaran al grabar la historia.')
      return
    }
    const saved: EvolucionTerapiaItem[] = []
    for (const item of data.filter(e => e.fecha || e.diagnostico || e.queSeHizo || e.percepcionPaciente || e.percepcionTerapeuta)) {
      const payload = { ...item, controlId, tipo, profesionalNombre, profesionalRegistro }
      const res = item.id ? await terapiaApi.update(item.id, payload) : await terapiaApi.create(payload)
      saved.push(res.data)
    }
    onChange(saved.length ? saved : [empty(tipoAtencion, diagnosticoPrincipal)])
    toast.success('Evoluciones de terapia guardadas')
  }

  const imprimir = () => {
    const titulo = tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'EVOLUCION TERAPIA OCUPACIONAL' : 'EVOLUCION TERAPIA FISICA'
    const pacienteNombre = historia?.pacienteNombre || historia?.paciente?.nombreCompleto || ''
    const documento = `${historia?.pacienteTipoDoc || historia?.paciente?.codTipoIdentificacion || ''} ${historia?.pacienteNumDoc || historia?.paciente?.numIdentificacion || ''}`.trim()
    const rows = data.map((item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${esc(item.fecha)}</td>
        <td>${esc(item.diagnostico)}</td>
        <td>${esc(item.queSeHizo)}</td>
        <td>${esc(item.percepcionPaciente)}</td>
        <td>${esc(item.percepcionTerapeuta)}</td>
      </tr>
    `).join('')
    const html = `
      <!doctype html>
      <html>
        <head>
          <title>${titulo}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; margin: 28px; font-size: 12px; }
            .header { text-align: center; border-bottom: 2px solid #0b5cab; padding-bottom: 10px; margin-bottom: 14px; }
            .title { font-size: 18px; font-weight: 800; color: #0b5cab; margin-top: 8px; }
            .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 16px; margin: 14px 0; }
            .meta div { border: 1px solid #cbd5e1; padding: 6px 8px; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; }
            th, td { border: 1px solid #cbd5e1; padding: 7px; vertical-align: top; word-wrap: break-word; }
            th { background: #eaf4ff; color: #0b5cab; font-size: 11px; }
            .sign { margin-top: 42px; width: 280px; border-top: 1px solid #0f172a; padding-top: 6px; }
            @media print { body { margin: 18mm; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div><strong>CENTRO INTEGRAL DE REHABILITACION DEL SUR S.A.S</strong></div>
            <div>NIT 900000000-0</div>
            <div class="title">${titulo}</div>
          </div>
          <div class="meta">
            <div><strong>Paciente:</strong> ${esc(pacienteNombre)}</div>
            <div><strong>Documento:</strong> ${esc(documento)}</div>
            <div><strong>Historia:</strong> ${esc(historia?.numeroHC)}</div>
            <div><strong>Fecha:</strong> ${esc(today())}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width: 36px">No.</th>
                <th style="width: 82px">Fecha</th>
                <th>Diagnostico</th>
                <th>Actividad realizada</th>
                <th>Percepcion paciente</th>
                <th>Percepcion terapeuta</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div class="sign">
            <strong>${esc(profesionalNombre)}</strong><br />
            Registro: ${esc(profesionalRegistro)}
          </div>
          <script>window.onload = function(){ window.print(); }</script>
        </body>
      </html>
    `
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(html)
    win.document.close()
  }

  return (
    <div>
      <div className="section-header">
        <div className="section-header-icon"><Activity size={18} /></div>
        <div className="section-header-title">{tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'Terapia Ocupacional' : 'Terapia Fisica'}</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {data.map((item, index) => (
          <div key={item.id || index} style={{ border: '1px solid #dbeafe', borderRadius: 8, padding: 16, background: '#fff' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
              <strong style={{ color: '#0072c8', fontSize: 14 }}>Evolucion #{index + 1}</strong>
              <button type="button" className="btn-icon danger" onClick={() => eliminar(index)} title="Eliminar evolucion">
                <Trash2 size={15} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 14, marginBottom: 14 }}>
              <Field label="Fecha" value={item.fecha || ''} onChange={v => set(index, 'fecha', v)} type="date" />
              <Field label="Diagnostico" value={item.diagnostico || ''} onChange={v => set(index, 'diagnostico', v)} placeholder="Diagnostico principal" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Field label="Que se hizo" value={item.queSeHizo || ''} onChange={v => set(index, 'queSeHizo', v)} type="textarea" rows={4} placeholder="Actividad realizada durante la sesion" />
              <Field label="Percepcion del paciente" value={item.percepcionPaciente || ''} onChange={v => set(index, 'percepcionPaciente', v)} type="textarea" rows={3} placeholder="Mejoria, tolerancia o sintomas referidos" />
              <Field label="Percepcion del terapeuta" value={item.percepcionTerapeuta || ''} onChange={v => set(index, 'percepcionTerapeuta', v)} type="textarea" rows={3} placeholder="Analisis funcional y evolucion observada" />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
        <button type="button" className="btn-secondary" onClick={agregar}>
          <Plus size={15} /> Agregar evolucion
        </button>
        <button type="button" className="btn-secondary" onClick={guardar}>
          <Save size={15} /> Guardar evoluciones
        </button>
        <button type="button" className="btn-secondary" onClick={imprimir}>
          <Printer size={15} /> Imprimir PDF
        </button>
      </div>
    </div>
  )
}
