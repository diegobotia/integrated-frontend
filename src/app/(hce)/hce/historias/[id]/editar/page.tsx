'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  HistoriaClinica, ControlConsulta, Antecedente,
  Solicitud, FormulaMedica, Indicacion, MedicoOpcion, JuntaMedica,
} from '@/features/hce/types/historia'
import { historiaApi, controlApi, medicoApi } from '@/features/hce/lib/api'
import { Field } from '@/features/hce/components/Field'
import toast from 'react-hot-toast'
import {
  User, Activity, ClipboardList, Stethoscope, FlaskConical,
  Pill, FileText, ChevronLeft, ChevronRight, Save, Plus, Trash2,
  ArrowLeft, CheckCircle, Eye
} from 'lucide-react'
import { BuscadorMedicamento } from '@/features/hce/components/BuscadorMedicamento'
import { BuscadorCIE10 } from '@/features/hce/components/BuscadorCIE10'

const SECCIONES = [
  { id: 0,  label: 'Identificacion',        icon: User },
  { id: 1,  label: 'Consulta y Enfermedad', icon: ClipboardList },
  { id: 2,  label: 'Revision por Sistemas', icon: Activity },
  { id: 3,  label: 'Antecedentes',          icon: FileText },
  { id: 4,  label: 'Signos Vitales',        icon: Activity },
  { id: 5,  label: 'Examen Fisico',         icon: Stethoscope },
  { id: 6,  label: 'Diagnostico',           icon: FlaskConical },
  { id: 7,  label: 'Solicitudes',           icon: ClipboardList },
  { id: 8,  label: 'Formulas Medicas',      icon: Pill },
  { id: 9,  label: 'Indicaciones',          icon: FileText },
  { id: 10, label: 'Juntas Medicas',        icon: Stethoscope },
]

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="section-header">
      <div className="section-header-icon">{icon}</div>
      <div className="section-header-title">{title}</div>
    </div>
  )
}

function PreviewPanel({ historia, control }: { historia: HistoriaClinica; control: ControlConsulta }) {
  const PreviewRow = ({ label, value }: { label: string; value?: string }) => {
    if (!value) return null
    return (
      <div style={{ marginBottom: 6 }}>
        <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: 1 }}>{label}</div>
        <div style={{ fontSize: 11, color: '#1a2234', lineHeight: 1.4, wordBreak: 'break-word' }}>{value}</div>
      </div>
    )
  }
  const PreviewSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0072c8', borderBottom: '1px solid #e0effe', paddingBottom: 4, marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  )

  const tieneInfo = historia.pacienteNombre || control.motivoConsulta || control.codigoDx

  return (
    <aside style={{ width: 260, flexShrink: 0 }}>
      <div style={{ position: 'sticky', top: 88, background: 'white', border: '1.5px solid #e0effe', borderRadius: 12, overflow: 'hidden', maxHeight: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Eye size={14} color="white" />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>Previzualizacion — Editando</span>
        </div>
        <div style={{ background: '#f8fafc', borderBottom: '1px solid #e0effe', padding: '10px 14px', textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#1a2234', textTransform: 'uppercase', lineHeight: 1.4 }}>Centro Integral de Rehabilitacion del Sur S.A.S</div>
          <div style={{ fontSize: 9, fontWeight: 700, color: '#0072c8', marginTop: 4, textTransform: 'uppercase' }}>Historia Clinica Ambulatorio</div>
        </div>
        <div style={{ overflowY: 'auto', padding: '12px 14px', flex: 1 }}>
          {!tieneInfo ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8' }}>
              <FileText size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
              <div style={{ fontSize: 11 }}>Los cambios apareceran aqui</div>
            </div>
          ) : (
            <>
              {historia.pacienteNombre && (
                <PreviewSection title="Paciente">
                  <PreviewRow label="Nombre" value={historia.pacienteNombre} />
                  <PreviewRow label="Documento" value={`${historia.pacienteTipoDoc || ''} ${historia.pacienteNumDoc || ''}`.trim()} />
                  <PreviewRow label="Ciudad" value={historia.pacienteCiudad} />
                  <PreviewRow label="Empresa / ARL" value={historia.pacienteEmpresa} />
                </PreviewSection>
              )}
              {(control.motivoConsulta || control.enfermedadActual) && (
                <PreviewSection title="Motivo de Consulta">
                  <PreviewRow label="Motivo" value={control.motivoConsulta} />
                  <PreviewRow label="Enfermedad" value={control.enfermedadActual?.slice(0, 100) + (control.enfermedadActual?.length > 100 ? '...' : '')} />
                </PreviewSection>
              )}
              {(control.codigoDx || control.descripcionDx) && (
                <PreviewSection title="Diagnostico">
                  <div style={{ background: '#eff6ff', borderRadius: 6, padding: '6px 8px', border: '1px solid #bfdbfe' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8' }}>{control.codigoDx} {control.descripcionDx}</div>
                  </div>
                </PreviewSection>
              )}
              {historia.antecedentes?.length > 0 && (
                <PreviewSection title={`Antecedentes (${historia.antecedentes.length})`}>
                  {historia.antecedentes.slice(0, 3).map((a, i) => (
                    <div key={i} style={{ background: '#f8fafc', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: '#0072c8' }}>{a.tipo}</div>
                      {a.descripcion && <div style={{ fontSize: 10, color: '#475569' }}>{a.descripcion.slice(0, 60)}{a.descripcion.length > 60 ? '...' : ''}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
              {control.juntasMedicas && control.juntasMedicas.length > 0 && (
                <PreviewSection title={`Juntas Medicas (${control.juntasMedicas.length})`}>
                  {control.juntasMedicas.slice(0, 3).map((j, i) => (
                    <div key={i} style={{ background: '#f0f7ff', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: '1px solid #bfdbfe' }}>
                      {j.descripcion && <div style={{ fontSize: 10, color: '#475569' }}>{j.descripcion.slice(0, 60)}{j.descripcion.length > 60 ? '...' : ''}</div>}
                      {j.fecha && <div style={{ fontSize: 9, color: '#64748b' }}>Fecha: {j.fecha}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
            </>
          )}
        </div>
        <div style={{ borderTop: '1px solid #e0effe', padding: '8px 14px', background: '#fff7ed', flexShrink: 0 }}>
          <div style={{ fontSize: 9, color: '#ea580c', textAlign: 'center', fontWeight: 600 }}>Modo edicion — cambios no guardados</div>
        </div>
      </div>
    </aside>
  )
}

export default function EditarHistoriaPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const [step, setStep] = useState(0)
  const [historia, setHistoria] = useState<HistoriaClinica | null>(null)
  const [control, setControl] = useState<ControlConsulta | null>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState<Set<number>>(new Set())
  const [medicosDisponibles, setMedicosDisponibles] = useState<MedicoOpcion[]>([])
  const [cargandoMedicos, setCargandoMedicos] = useState(false)

  useEffect(() => {
    const cargarMedicos = async () => {
      setCargandoMedicos(true)
      try {
        const res = await medicoApi.listar()
        setMedicosDisponibles(res.data)
      } catch {
        setMedicosDisponibles([])
      } finally {
        setCargandoMedicos(false)
      }
    }
    cargarMedicos()
  }, [])

  useEffect(() => {
    const cargar = async () => {
      try {
        const resH = await historiaApi.getById(id)
        const h: HistoriaClinica = resH.data

        if (h.estado === 'CERRADA') {
          toast.error('Esta historia esta cerrada y no puede editarse.')
          router.push('/')
          return
        }

        h.antecedentes = h.antecedentes ?? []
        setHistoria(h)

        const resC = await controlApi.getByHistoria(id)
        const controles: ControlConsulta[] = resC.data

        if (controles.length > 0) {
          const c = controles[0]
          c.solicitudes = c.solicitudes ?? []
          c.formulasMedicas = c.formulasMedicas ?? []
          c.indicaciones = c.indicaciones ?? []
          c.juntasMedicas = c.juntasMedicas ?? []
          setControl(c)
        } else {
          setControl({
            solicitudes: [],
            formulasMedicas: [],
            indicaciones: [],
            juntasMedicas: [],
            motivoConsulta: '',
            enfermedadActual: '',
            finalidadConsulta: '',
            causaExterna: '',
            codigoDx: '',
            descripcionDx: '',
            tipoDx: '',
            diagnosticoClinico: '',
            evaluacionParaclinicos: '',
            analisisPlan: '',
            presionArterial: '',
            pulso: '',
            frecuenciaRespiratoria: '',
            temperatura: '',
            peso: '',
            talla: '',
            saturacion: '',
            escalaDolor: '',
            imc: '',
            pam: '',
            medicoTipoDoc: '',
            medicoNumDoc: '',
            medicoNombre: '',
            medicoRegistro: '',
            medicoEspecialidad: '',
          } as any)
        }
      } catch {
        toast.error('No se encontro la historia clinica.')
        router.push('/')
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [id])

  const setH = (field: keyof HistoriaClinica) => (value: string) =>
    setHistoria(prev => prev ? ({ ...prev, [field]: value }) : prev)
  const setC = (field: keyof ControlConsulta) => (value: string) =>
    setControl(prev => prev ? ({ ...prev, [field]: value }) : prev)

  const addAntecedente = () =>
    setHistoria(prev => prev ? ({ ...prev, antecedentes: [...prev.antecedentes, { fecha: '', tipo: '', descripcion: '' }] }) : prev)
  const updateAntecedente = (i: number, field: keyof Antecedente, val: string) =>
    setHistoria(prev => { if (!prev) return prev; const list = [...prev.antecedentes]; list[i] = { ...list[i], [field]: val }; return { ...prev, antecedentes: list } })
  const removeAntecedente = (i: number) =>
    setHistoria(prev => prev ? ({ ...prev, antecedentes: prev.antecedentes.filter((_, idx) => idx !== i) }) : prev)

  const addSolicitud = () =>
    setControl(prev => prev ? ({ ...prev, solicitudes: [...(prev.solicitudes ?? []), { codigo: '', descripcion: '', fechaHora: '', cantidad: '', observacion: '' }] }) : prev)
  const updateSolicitud = (i: number, field: keyof Solicitud, val: string) =>
    setControl(prev => { if (!prev) return prev; const list = [...(prev.solicitudes ?? [])]; list[i] = { ...list[i], [field]: val }; return { ...prev, solicitudes: list } })
  const removeSolicitud = (i: number) =>
    setControl(prev => prev ? ({ ...prev, solicitudes: (prev.solicitudes ?? []).filter((_, idx) => idx !== i) }) : prev)

  const addFormula = () =>
    setControl(prev => prev ? ({ ...prev, formulasMedicas: [...(prev.formulasMedicas ?? []), { codigo: '', descripcion: '', dosis: '', fechaHora: '', cantidad: '', observacion: '' }] }) : prev)
  const updateFormula = (i: number, field: keyof FormulaMedica, val: string) =>
    setControl(prev => { if (!prev) return prev; const list = [...(prev.formulasMedicas ?? [])]; list[i] = { ...list[i], [field]: val }; return { ...prev, formulasMedicas: list } })
  const removeFormula = (i: number) =>
    setControl(prev => prev ? ({ ...prev, formulasMedicas: (prev.formulasMedicas ?? []).filter((_, idx) => idx !== i) }) : prev)

  const addIndicacion = () =>
    setControl(prev => prev ? ({ ...prev, indicaciones: [...(prev.indicaciones ?? []), { fecha: '', descripcion: '' }] }) : prev)
  const updateIndicacion = (i: number, field: keyof Indicacion, val: string) =>
    setControl(prev => { if (!prev) return prev; const list = [...(prev.indicaciones ?? [])]; list[i] = { ...list[i], [field]: val }; return { ...prev, indicaciones: list } })
  const removeIndicacion = (i: number) =>
    setControl(prev => prev ? ({ ...prev, indicaciones: (prev.indicaciones ?? []).filter((_, idx) => idx !== i) }) : prev)

  const addJunta = () => {
    if ((control?.juntasMedicas?.length ?? 0) >= 8) return
    setControl(prev => prev ? ({
      ...prev,
      juntasMedicas: [...(prev.juntasMedicas ?? []), {
        medicoId: '',
        especialidadId: '',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
      }],
    }) : prev)
  }
  const updateJunta = (i: number, field: keyof JuntaMedica, val: string) =>
    setControl(prev => {
      if (!prev) return prev
      const list = [...(prev.juntasMedicas ?? [])]
      list[i] = { ...list[i], [field]: val }
      return { ...prev, juntasMedicas: list }
    })
  const removeJunta = (i: number) =>
    setControl(prev => prev ? ({
      ...prev,
      juntasMedicas: (prev.juntasMedicas ?? []).filter((_, idx) => idx !== i),
    }) : prev)

  const nextStep = () => {
    setCompleted(prev => new Set(Array.from(prev).concat(step)))
    setStep(s => Math.min(s + 1, SECCIONES.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const prevStep = () => setStep(s => Math.max(s - 1, 0))

  const handleGrabar = async () => {
    if (!historia || !control) return
    if (!historia.pacienteNombre) { toast.error('El nombre del paciente es obligatorio'); return }
    setSaving(true)
    try {
      await historiaApi.update(id, { ...historia, estado: 'GRABADA' })
      if (control.id) {
        await controlApi.update(control.id, { ...control, estado: 'GRABADA' } as any)
      }
      toast.success('Historia grabada. Puedes seguir editandola.')
      router.push('/')
    } catch {
      toast.error('Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  const handleGuardarYCerrar = async () => {
    if (!historia || !control) return
    if (!historia.pacienteNombre) { toast.error('El nombre del paciente es obligatorio'); return }
    if (!confirm('Cerrar esta historia clinica? Una vez cerrada no podra editarse.')) return
    setSaving(true)
    try {
      await historiaApi.update(id, { ...historia, estado: 'CERRADA' })
      if (control.id) {
        await controlApi.update(control.id, { ...control, estado: 'CERRADA' } as any)
      }
      await historiaApi.cerrar(id)
      toast.success('Historia clinica cerrada y guardada definitivamente.')
      router.push('/')
    } catch {
      toast.error('Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--c-muted)' }}>
      Cargando historia clinica...
    </div>
  )

  if (!historia || !control) return null

  const renderSeccion = () => {
    switch (step) {
      case 0: return (
        <div>
          <SectionHeader icon={<User size={18} />} title="Identificacion del Paciente" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <Field label="Nombre completo del Paciente" value={historia.pacienteNombre || ''} onChange={setH('pacienteNombre')} placeholder="Nombre completo" required />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
              <div className="field-group">
                <label className="field-label">Tipo Doc.</label>
                <select className="field-input" value={historia.pacienteTipoDoc || ''} onChange={e => setH('pacienteTipoDoc')(e.target.value)}>
                  <option value="">Tipo</option>
                  <option value="CC">CC</option>
                  <option value="TI">TI</option>
                  <option value="CE">CE</option>
                  <option value="PA">PA</option>
                  <option value="RC">RC</option>
                  <option value="NIT">NIT</option>
                </select>
              </div>
              <Field label="Numero de Documento" value={historia.pacienteNumDoc || ''} onChange={setH('pacienteNumDoc')} placeholder="Numero" />
            </div>
            <Field label="Lugar de Nacimiento" value={historia.pacienteLugarNacimiento || ''} onChange={setH('pacienteLugarNacimiento')} placeholder="Ciudad" />
            <Field label="Fecha de Nacimiento" value={historia.pacienteFechaNacimiento || ''} onChange={setH('pacienteFechaNacimiento')} type="date" />
            <Field label="Estado Civil" value={historia.pacienteEstadoCivil || ''} onChange={setH('pacienteEstadoCivil')} placeholder="Ej: Union libre" />
            <Field label="Edad" value={historia.pacienteEdad || ''} onChange={setH('pacienteEdad')} placeholder="Ej: 45 anos" />
            <Field label="Ocupacion" value={historia.pacienteOcupacion || ''} onChange={setH('pacienteOcupacion')} placeholder="Profesion u oficio" />
            <Field label="Sexo" value={historia.pacienteSexo || ''} onChange={setH('pacienteSexo')} placeholder="Femenino / Masculino" />
            <Field label="Ciudad" value={historia.pacienteCiudad || ''} onChange={setH('pacienteCiudad')} placeholder="Ciudad de residencia" />
            <Field label="Barrio" value={historia.pacienteBarrio || ''} onChange={setH('pacienteBarrio')} placeholder="Barrio" />
            <Field label="Direccion" value={historia.pacienteDireccion || ''} onChange={setH('pacienteDireccion')} placeholder="Direccion de residencia" />
            <Field label="Telefono" value={historia.pacienteTelefono || ''} onChange={setH('pacienteTelefono')} placeholder="Numero de contacto" />
            <Field label="Estrato / Tipo Afiliacion" value={historia.pacienteEstrato || ''} onChange={setH('pacienteEstrato')} placeholder="Cotizante / Beneficiario..." />
            <Field label="Grupo Sanguineo (GS-RH)" value={historia.pacienteGrupoSanguineo || ''} onChange={setH('pacienteGrupoSanguineo')} placeholder="Ej: O+" />
            <Field label="Acudiente" value={historia.pacienteAcudiente || ''} onChange={setH('pacienteAcudiente')} placeholder="Nombre del acudiente" />
            <Field label="Telefono Acudiente" value={historia.pacienteTelefonoAcudiente || ''} onChange={setH('pacienteTelefonoAcudiente')} placeholder="Telefono" />
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Empresa / ARL" value={historia.pacienteEmpresa || ''} onChange={setH('pacienteEmpresa')} placeholder="Ej: ARL - AXA COLPATRIA..." />
            </div>
            <Field label="Sede" value={historia.sedeNombre || ''} onChange={setH('sedeNombre')} placeholder="Ej: Sede Norte, Sede Sur" />
            <Field label="Motivo inicial de apertura" value={historia.motivoConsultaInicial || ''} onChange={setH('motivoConsultaInicial')} placeholder="Motivo de apertura" />
          </div>
        </div>
      )
      case 1: return (
        <div>
          <SectionHeader icon={<ClipboardList size={18} />} title="Motivo de Consulta y Enfermedad Actual" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Motivo de Consulta" value={control.motivoConsulta || ''} onChange={setC('motivoConsulta')} type="textarea" rows={2} placeholder="Describe el motivo principal" required />
            <Field label="Enfermedad Actual" value={control.enfermedadActual || ''} onChange={setC('enfermedadActual')} type="textarea" rows={8} placeholder="Descripcion detallada, cronologia, tratamientos previos..." />
          </div>
        </div>
      )
      case 2: return (
        <div>
          <SectionHeader icon={<Activity size={18} />} title="Revision por Sistemas" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>Escriba Normal si no hay hallazgos.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Respiratorio','respiratorio'],['Piel y Anexos','pielAnexos'],
              ['Organos de los Sentidos','organosSentidos'],['Osteomuscular','osteomuscular'],
              ['Cardiovascular','cardiovascular'],['Endocrino','endocrino'],
              ['Gastrointestinal','gastrointestinal'],['Psicosocial','psicosocial'],
              ['Genitourinario','genitourinario'],['Linfatico','linfatico'],
              ['Neurologico','neurologico'],['Otro','otroSistema'],
            ].map(([label, field]) => (
              <Field key={field} label={label} value={(control as any)[field] || ''} onChange={setC(field as keyof ControlConsulta)} placeholder="Normal" />
            ))}
          </div>
        </div>
      )
      case 3: return (
        <div>
          <SectionHeader icon={<FileText size={18} />} title="Antecedentes" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(historia.antecedentes ?? []).map((a, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Antecedente #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeAntecedente(i)}><Trash2 size={13} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Fecha" value={a.fecha || ''} onChange={v => updateAntecedente(i, 'fecha', v)} type="date" />
                  <div className="field-group">
                    <label className="field-label">Tipo</label>
                    <select className="field-input" value={a.tipo || ''} onChange={e => updateAntecedente(i, 'tipo', e.target.value)}>
                      <option value="">Seleccionar tipo...</option>
                      {['PATOLOGICOS','QUIRURGICOS','MEDICAMENTOS EN USO','FAMILIARES','ALERGIAS A MEDICAMENTOS','OCULARES','ACTIVIDAD FISICA','TOXICOS','OTRO','AYUDAS DIAGNOSTICAS'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <Field label="Descripcion" value={a.descripcion || ''} onChange={v => updateAntecedente(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Descripcion detallada..." />
              </div>
            ))}
            <button className="btn-secondary" onClick={addAntecedente} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar antecedente</button>
          </div>
        </div>
      )
      case 4: return (
        <div>
          <SectionHeader icon={<Activity size={18} />} title="Signos Vitales" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <Field label="Presion Arterial" value={control.presionArterial || ''} onChange={v => {
              setC('presionArterial')(v)
              const partes = v.split('/')
              if (partes.length === 2) {
                const sis = parseFloat(partes[0]), dia = parseFloat(partes[1])
                if (!isNaN(sis) && !isNaN(dia)) setC('pam')(((sis + 2 * dia) / 3).toFixed(1))
              }
            }} placeholder="120/80" />
            <Field label="Pulso (lpm)" value={control.pulso || ''} onChange={setC('pulso')} placeholder="72 lpm" />
            <Field label="Frec. Respiratoria (rpm)" value={control.frecuenciaRespiratoria || ''} onChange={setC('frecuenciaRespiratoria')} placeholder="16 rpm" />
            <Field label="Temperatura (C)" value={control.temperatura || ''} onChange={setC('temperatura')} placeholder="36.5" />
            <Field label="Peso (kg)" value={control.peso || ''} onChange={v => {
              setC('peso')(v)
              const p = parseFloat(v), t = parseFloat(control.talla || '')
              if (!isNaN(p) && !isNaN(t) && t > 0) setC('imc')((p / (t * t)).toFixed(1))
            }} placeholder="70" />
            <Field label="Talla (m)" value={control.talla || ''} onChange={v => {
              setC('talla')(v)
              const p = parseFloat(control.peso || ''), t = parseFloat(v)
              if (!isNaN(p) && !isNaN(t) && t > 0) setC('imc')((p / (t * t)).toFixed(1))
            }} placeholder="1.70" />
            <Field label="Saturacion O2 (%)" value={control.saturacion || ''} onChange={setC('saturacion')} placeholder="95-100%" />
            <Field label="Escala de Dolor (0-10)" value={control.escalaDolor || ''} onChange={v => {
              const num = parseInt(v)
              if (v === '' || (!isNaN(num) && num >= 0 && num <= 10)) setC('escalaDolor')(v)
            }} placeholder="0-10" />
            <div className="field-group">
              <label className="field-label">IMC (calculado)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.imc ? '#0072c8' : '#b0b9c8' }}>{control.imc ? `${control.imc} kg/m2` : '0'}</span>
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">PAM (calculada)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.pam ? '#0072c8' : '#b0b9c8' }}>{control.pam ? `${control.pam} mmHg` : '0'}</span>
              </div>
            </div>
          </div>
        </div>
      )
      case 5: return (
        <div>
          <SectionHeader icon={<Stethoscope size={18} />} title="Hallazgos Examen Fisico" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>Escriba Normal si no hay hallazgos.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Cabeza','cabeza'],['Abdomen','abdomen'],['Ojos','ojos'],['Pelvis','pelvis'],
              ['Oidos','oidos'],['Tacto Rectal','tactoRectal'],['Nariz','nariz'],
              ['Genitourinario','genitourinarioExamen'],['Boca','boca'],
              ['Extremidades Superiores','extremidadesSuperiores'],['Garganta','garganta'],
              ['Cuello','cuello'],['Torax','torax'],['Espalda','espalda'],
              ['Corazon','corazon'],['Piel','pielExamen'],['Pulmon','pulmon'],
              ['Endocrino','endocrinoExamen'],['Sistema Nervioso','sistemaNervioso'],
            ].map(([label, field]) => (
              <Field key={field} label={label} value={(control as any)[field] || ''} onChange={setC(field as keyof ControlConsulta)} placeholder="Normal" />
            ))}
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Extremidades Inferiores" value={control.extremidadesInferiores || ''} onChange={setC('extremidadesInferiores')} type="textarea" rows={4} placeholder="Describa hallazgos detallados..." />
            </div>
          </div>
        </div>
      )
      case 6: return (
        <div>
          <SectionHeader icon={<FlaskConical size={18} />} title="Evaluacion Paraclinicos y Diagnostico" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Evaluacion Paraclinicos" value={control.evaluacionParaclinicos || ''} onChange={setC('evaluacionParaclinicos')} type="textarea" rows={3} placeholder="Resultados de examenes..." />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
              <BuscadorCIE10 codigoValue={control.codigoDx || ''} descripcionValue={control.descripcionDx || ''}
                onSelect={(codigo, descripcion) => { setC('codigoDx')(codigo); setC('descripcionDx')(descripcion) }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Tipo de Diagnostico" value={control.tipoDx || ''} onChange={setC('tipoDx')} placeholder="Confirmado, Impresion..." />
              <div className="field-group">
                <label className="field-label">Finalidad de Consulta (RIPS)</label>
                <select className="field-input" value={control.finalidadConsulta || ''} onChange={e => setC('finalidadConsulta')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="11">11 - Valoracion integral para promocion y mantenimiento</option>
                  <option value="12">12 - Deteccion temprana de enfermedad general</option>
                  <option value="13">13 - Deteccion temprana de enfermedad laboral</option>
                  <option value="14">14 - Proteccion especifica</option>
                  <option value="15">15 - Diagnostico</option>
                  <option value="16">16 - Tratamiento</option>
                  <option value="17">17 - Rehabilitacion</option>
                  <option value="18">18 - Paliacion</option>
                  <option value="19">19 - Planificacion familiar y anticoncepcion</option>
                  <option value="20">20 - Promocion y apoyo a la lactancia materna</option>
                </select>
              </div>
              <Field label="Diagnostico Clinico" value={control.diagnosticoClinico || ''} onChange={setC('diagnosticoClinico')} placeholder="Ej: Tobillo izquierdo" />
              <div className="field-group">
                <label className="field-label">Causa Externa (RIPS)</label>
                <select className="field-input" value={control.causaExterna || ''} onChange={e => setC('causaExterna')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="01">01 - Accidente de trabajo</option>
                  <option value="02">02 - Accidente de transito</option>
                  <option value="03">03 - Accidente en recreacion o deporte</option>
                  <option value="04">04 - Accidente en el hogar</option>
                  <option value="05">05 - Lesion por agresion</option>
                  <option value="06">06 - Lesion auto infligida</option>
                  <option value="11">11 - Enfermedad general</option>
                  <option value="12">12 - Enfermedad laboral</option>
                  <option value="13">13 - Otra</option>
                </select>
              </div>
            </div>
            <Field label="Analisis y Plan" value={control.analisisPlan || ''} onChange={setC('analisisPlan')} type="textarea" rows={6} placeholder="Analisis clinico y plan de manejo..." />
          </div>
        </div>
      )
      case 7: return (
        <div>
          <SectionHeader icon={<ClipboardList size={18} />} title="Solicitudes" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(control.solicitudes ?? []).map((s, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Solicitud #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeSolicitud(i)}><Trash2 size={13} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Codigo" value={s.codigo || ''} onChange={v => updateSolicitud(i, 'codigo', v)} placeholder="Ej: 890243" />
                  <Field label="Fecha y Hora" value={s.fechaHora || ''} onChange={v => updateSolicitud(i, 'fechaHora', v)} placeholder="DD/MM/AAAA HH:MM" />
                  <Field label="Cantidad" value={s.cantidad || ''} onChange={v => updateSolicitud(i, 'cantidad', v)} placeholder="1" />
                </div>
                <Field label="Descripcion" value={s.descripcion || ''} onChange={v => updateSolicitud(i, 'descripcion', v)} placeholder="Servicio solicitado" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Observacion" value={s.observacion || ''} onChange={v => updateSolicitud(i, 'observacion', v)} type="textarea" rows={2} placeholder="Observaciones adicionales..." />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addSolicitud} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar solicitud</button>
          </div>
        </div>
      )
      case 8: return (
        <div>
          <SectionHeader icon={<Pill size={18} />} title="Formulas Medicas" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(control.formulasMedicas ?? []).map((f, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Medicamento #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeFormula(i)}><Trash2 size={13} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Codigo" value={f.codigo || ''} onChange={v => updateFormula(i, 'codigo', v)} placeholder="Ej: MD002" />
                  <Field label="Fecha y Hora" value={f.fechaHora || ''} onChange={v => updateFormula(i, 'fechaHora', v)} placeholder="DD/MM/AAAA HH:MM" />
                  <Field label="Cantidad" value={f.cantidad || ''} onChange={v => updateFormula(i, 'cantidad', v)} placeholder="Ej: 90" />
                </div>
                <div className="field-group">
                  <label className="field-label">Medicamento</label>
                  <BuscadorMedicamento value={f.descripcion || ''} onChange={descripcion => updateFormula(i, 'descripcion', descripcion)} />
                </div>
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Field label="Dosis" value={f.dosis || ''} onChange={v => updateFormula(i, 'dosis', v)} placeholder="Ej: 1 cada 8 horas" />
                  <Field label="Observacion" value={f.observacion || ''} onChange={v => updateFormula(i, 'observacion', v)} placeholder="Instrucciones adicionales" />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addFormula} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar medicamento</button>
          </div>
        </div>
      )
      case 9: return (
        <div>
          <SectionHeader icon={<FileText size={18} />} title="Indicaciones" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(control.indicaciones ?? []).map((ind, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Indicacion #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeIndicacion(i)}><Trash2 size={13} /></button>
                </div>
                <Field label="Fecha" value={ind.fecha || ''} onChange={v => updateIndicacion(i, 'fecha', v)} placeholder="DD/MM/AAAA HH:MM" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Descripcion" value={ind.descripcion || ''} onChange={v => updateIndicacion(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Texto de la indicacion..." />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addIndicacion} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar indicacion</button>
          </div>
        </div>
      )
      case 10: return (
        <div>
          <SectionHeader icon={<Stethoscope size={18} />} title="Juntas Medicas" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>
            Registra los medicos que participaran en el tratamiento del paciente (maximo 8).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(control.juntasMedicas ?? []).map((j, i) => {
              const medicoSel = medicosDisponibles.find(m => m.id === j.medicoId)
              return (
                <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Medico #{i + 1}</span>
                    <button className="btn-danger" onClick={() => removeJunta(i)}><Trash2 size={13} /></button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div className="field-group">
                      <label className="field-label">Medico *</label>
                      <select
                        className="field-input"
                        value={j.medicoId}
                        onChange={e => {
                          updateJunta(i, 'medicoId', e.target.value)
                          updateJunta(i, 'especialidadId', '')
                        }}
                      >
                        <option value="">{cargandoMedicos ? 'Cargando...' : 'Seleccionar medico...'}</option>
                        {medicosDisponibles.map(m => (
                          <option key={m.id} value={m.id}>{m.nombreCompleto} — Reg. {m.registro}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Especialidad *</label>
                      <select
                        className="field-input"
                        value={j.especialidadId}
                        onChange={e => updateJunta(i, 'especialidadId', e.target.value)}
                        disabled={!medicoSel}
                      >
                        <option value="">{!medicoSel ? 'Seleccione un medico primero' : 'Seleccionar especialidad...'}</option>
                        {medicoSel?.especialidades.map(esp => (
                          <option key={esp.id} value={esp.id}>{esp.especialidad}</option>
                        ))}
                      </select>
                    </div>
                    <Field label="Fecha" value={j.fecha} type="date" onChange={v => updateJunta(i, 'fecha', v)} />
                  </div>
                  <Field
                    label="Descripcion / Observaciones"
                    value={j.descripcion}
                    onChange={v => updateJunta(i, 'descripcion', v)}
                    type="textarea"
                    rows={3}
                    placeholder="Motivo de la junta, observaciones del medico..."
                  />
                </div>
              )
            })}

            {(control.juntasMedicas?.length ?? 0) < 8 && (
              <button className="btn-secondary" onClick={addJunta} style={{ alignSelf: 'flex-start' }}>
                <Plus size={15} /> Agregar medico a la junta
              </button>
            )}

            {(control.juntasMedicas?.length ?? 0) === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--c-muted)', background: 'white', borderRadius: 10, border: '1.5px dashed #e0effe' }}>
                <Stethoscope size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                <div style={{ fontSize: 13 }}>No hay medicos en junta</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Agrega medicos si el paciente requiere atencion multidisciplinaria</div>
              </div>
            )}
          </div>

          <div style={{ marginTop: 24, padding: 20, background: 'linear-gradient(135deg, #fff7ed, #ffedd5)', borderRadius: 12, border: '1.5px solid #fed7aa' }}>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15, marginBottom: 12, color: '#ea580c' }}>Resumen — Historia en edicion</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
              <div><strong>Paciente:</strong> {historia.pacienteNombre || '—'}</div>
              <div><strong>Documento:</strong> {historia.pacienteNumDoc || '—'}</div>
              <div><strong>Diagnostico:</strong> {control.codigoDx} {control.descripcionDx}</div>
              <div><strong>Antecedentes:</strong> {historia.antecedentes?.length ?? 0}</div>
              <div><strong>Medicos en junta:</strong> {control.juntasMedicas?.length ?? 0}</div>
              <div><strong>Medicamentos:</strong> {control.formulasMedicas?.length ?? 0}</div>
            </div>
          </div>
        </div>
      )
      default: return null
    }
  }

  return (
    <div style={{ height: '100%', background: 'var(--c-bg)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flex: 1, minHeight: 0, maxWidth: 1400, margin: '0 auto', width: '100%', padding: '28px 24px', gap: 20 }}>
        <aside style={{ width: 200, flexShrink: 0, overflowY: 'auto' }}>
          <div style={{ marginBottom: 16 }}>
            <Link href="/hce" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--c-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none', marginBottom: 8 }}><ArrowLeft size={16} /> Volver</Link>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 16 }}>Editando Historia Clínica</div>
            <div style={{ fontSize: 11, color: '#ea580c', fontWeight: 600 }}>N {historia.numeroHC} — {historia.pacienteNombre}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
              <span style={{ fontSize: 11, background: '#fff7ed', color: '#ea580c', padding: '2px 10px', borderRadius: 999, border: '1px solid #fed7aa', fontWeight: 600 }}>Modo edición</span>
              <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>Sección {step + 1} de {SECCIONES.length}</span>
            </div>
          </div>
          <div className="section-card" style={{ padding: 12, position: 'sticky', top: 88 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-muted)', padding: '4px 14px 8px' }}>Secciones</div>
            {SECCIONES.map(s => {
              const Icon = s.icon
              const isActive = step === s.id
              const isDone = completed.has(s.id)
              return (
                <button key={s.id} onClick={() => setStep(s.id)} className={`wizard-step ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`} style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {isDone && !isActive ? <CheckCircle size={15} style={{ color: '#16a34a', flexShrink: 0 }} /> : <Icon size={15} style={{ flexShrink: 0 }} />}
                  <span style={{ fontSize: 12 }}>{s.label}</span>
                </button>
              )
            })}
          </div>
        </aside>

        <main style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="section-card" style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>{renderSeccion()}</div>
          <div style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', paddingTop: 14 }}>
            <button className="btn-secondary" onClick={prevStep} disabled={step === 0} style={{ opacity: step === 0 ? 0.4 : 1 }}>
              <ChevronLeft size={16} /> Anterior
            </button>
            <div style={{ display: 'flex', gap: 10 }}>
              {step < SECCIONES.length - 1 ? (
                <button className="btn-primary" onClick={nextStep}>Siguiente <ChevronRight size={16} /></button>
              ) : (
                <>
                  <button className="btn-secondary" onClick={handleGrabar} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Save size={15} />{saving ? 'Guardando...' : 'Grabar Borrador'}
                  </button>
                  <button onClick={handleGuardarYCerrar} disabled={saving} style={{ background: 'linear-gradient(135deg, #059669, #10b981)', color: 'white', border: 'none', borderRadius: 9, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(5,150,105,0.3)' }}>
                    <CheckCircle size={15} />{saving ? 'Cerrando...' : 'Guardar y Cerrar'}
                  </button>
                </>
              )}
            </div>
          </div>
        </main>

        <PreviewPanel historia={historia} control={control} />
      </div>
    </div>
  )
}