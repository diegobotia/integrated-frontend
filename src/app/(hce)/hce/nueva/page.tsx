'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  HistoriaClinica, ControlConsulta, Antecedente,
  Solicitud, FormulaMedica, Indicacion, JuntaMedica, MedicoOpcion,
  historiaVacia, controlVacio, Constancia
} from '@/features/hce/types/historia'
import { historiaApi, controlApi, admisionApi, medicoApi } from '@/features/hce/lib/api'
import { Field } from '@/features/hce/components/Field'
import { useAuth } from '@/features/login/context/AuthContext'
import { getMedicoProfile } from '@/features/hce/lib/medicoProfile'
import { tokenStorage } from '@/shared/services/httpClient'
import toast from 'react-hot-toast'
import {
  User, Activity, ClipboardList, Stethoscope, FlaskConical,
  Pill, FileText, ChevronLeft, ChevronRight, Save, Plus, Trash2,
  ArrowLeft, CheckCircle, Eye, Loader, AlertTriangle
} from 'lucide-react'
import axios from 'axios'
import { BuscadorMedicamento } from '@/features/hce/components/BuscadorMedicamento'
import { BuscadorCIE10 } from '@/features/hce/components/BuscadorCIE10'
import { BuscadorAlergiaMedicamento } from '@/features/hce/components/BuscadorAlergiaMedicamento'
import { SectionConstancias } from '@/features/hce/components/SectionConstancias'
import { useMedicamentosAlergia } from '@/features/hce/lib/UseMedicamentosAlergia'

const SECCIONES = [
  { id: 0,  label: 'Identificación',        icon: User },
  { id: 1,  label: 'Consulta y Enfermedad', icon: ClipboardList },
  { id: 2,  label: 'Revisión por Sistemas', icon: Activity },
  { id: 3,  label: 'Antecedentes',          icon: FileText },
  { id: 4,  label: 'Signos Vitales',        icon: Activity },
  { id: 5,  label: 'Examen Físico',         icon: Stethoscope },
  { id: 6,  label: 'Diagnóstico',           icon: FlaskConical },
  { id: 7,  label: 'Solicitudes',           icon: ClipboardList },
  { id: 8,  label: 'Fórmulas Médicas',      icon: Pill },
  { id: 9,  label: 'Indicaciones',          icon: FileText },
  { id: 10, label: 'Junta Médica',          icon: Stethoscope },
  { id: 11, label: 'Constancias',           icon: FileText },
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
  const nombre = historia.paciente
    ? `${historia.paciente.nombres} ${historia.paciente.apellidos}`
    : historia.pacienteNombre || ''
  const doc = historia.paciente?.num_identificacion || historia.pacienteNumDoc || ''
  const tieneInfo = nombre || control.motivoConsulta || control.codigoDx
  return (
    <aside style={{ width: 260, flexShrink: 0 }}>
      <div style={{ background: 'white', border: '1.5px solid #e0effe', borderRadius: 12, overflow: 'hidden', maxHeight: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <div style={{ background: 'linear-gradient(135deg, #0072c8, #0c91ea)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Eye size={14} color="white" />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>Previsualización</span>
        </div>
        <div style={{ background: '#f8fafc', borderBottom: '1px solid #e0effe', padding: '10px 14px', textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#1a2234', textTransform: 'uppercase', lineHeight: 1.4 }}>Centro Integral de Rehabilitación del Sur S.A.S</div>
          <div style={{ fontSize: 9, fontWeight: 700, color: '#0072c8', marginTop: 4, textTransform: 'uppercase' }}>Historia Clínica Ambulatorio</div>
        </div>
        <div style={{ overflowY: 'auto', padding: '12px 14px', flex: 1 }}>
          {!tieneInfo ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8' }}>
              <FileText size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
              <div style={{ fontSize: 11 }}>Llena el formulario para ver la previsualización</div>
            </div>
          ) : (
            <>
              {nombre && (
                <PreviewSection title="Paciente">
                  <PreviewRow label="Nombre" value={nombre} />
                  <PreviewRow label="Documento" value={doc} />
                </PreviewSection>
              )}
              {(control.motivoConsulta || control.enfermedadActual) && (
                <PreviewSection title="Motivo de Consulta">
                  <PreviewRow label="Motivo" value={control.motivoConsulta} />
                  <PreviewRow label="Enfermedad" value={control.enfermedadActual?.slice(0, 100) + (control.enfermedadActual?.length > 100 ? '…' : '')} />
                </PreviewSection>
              )}
              {(control.codigoDx || control.descripcionDx) && (
                <PreviewSection title="Diagnóstico">
                  <div style={{ background: '#eff6ff', borderRadius: 6, padding: '6px 8px', border: '1px solid #bfdbfe' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8' }}>{control.codigoDx} {control.descripcionDx}</div>
                    {control.tipoDx && <div style={{ fontSize: 9, color: '#64748b', marginTop: 2 }}>{control.tipoDx}</div>}
                  </div>
                </PreviewSection>
              )}
              {historia.antecedentes.length > 0 && (
                <PreviewSection title={`Antecedentes (${historia.antecedentes.length})`}>
                  {historia.antecedentes.slice(0, 3).map((a, i) => (
                    <div key={i} style={{ background: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fef2f2' : '#f8fafc', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: `1px solid ${a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fca5a5' : '#e2e8f0'}` }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#dc2626' : '#0072c8' }}>{a.tipo}</div>
                      {a.descripcion && <div style={{ fontSize: 10, color: '#475569' }}>{a.descripcion.slice(0, 60)}{a.descripcion.length > 60 ? '…' : ''}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
              {control.formulasMedicas.length > 0 && (
                <PreviewSection title={`Fórmulas (${control.formulasMedicas.length})`}>
                  {control.formulasMedicas.slice(0, 3).map((f, i) => (
                    <div key={i} style={{ background: '#f0fdf4', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: '1px solid #bbf7d0' }}>
                      <div style={{ fontSize: 10, color: '#1a2234' }}>{f.descripcion}</div>
                      {f.dosis && <div style={{ fontSize: 9, color: '#64748b' }}>Dosis: {f.dosis}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
              {control.juntasMedicas.length > 0 && (
                <PreviewSection title={`Junta Médica (${control.juntasMedicas.length})`}>
                  {control.juntasMedicas.slice(0, 3).map((j, i) => (
                    <div key={i} style={{ background: '#f0f7ff', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: '1px solid #e0effe' }}>
                      <div style={{ fontSize: 10, fontWeight: 600, color: '#0072c8' }}>{j.medicoNombre || 'Médico'}</div>
                      {j.fecha && <div style={{ fontSize: 9, color: '#94a3b8' }}>{j.fecha}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
            </>
          )}
        </div>
        <div style={{ borderTop: '1px solid #e0effe', padding: '8px 14px', background: '#f8fafc', flexShrink: 0 }}>
          <div style={{ fontSize: 9, color: '#94a3b8', textAlign: 'center' }}>Vista previa en tiempo real</div>
        </div>
      </div>
    </aside>
  )
}

function NuevaHistoriaContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const admisionId = searchParams.get('admisionId')
  const pacienteId = searchParams.get('pacienteId')
  const desdeAdmision = !!admisionId && !!pacienteId

  const [step, setStep] = useState(0)
  const [historia, setHistoria] = useState<HistoriaClinica>(historiaVacia)
  const [control, setControl] = useState<ControlConsulta>(controlVacio)
  const [saving, setSaving] = useState(false)
  const [loadingAdmision, setLoadingAdmision] = useState(false)
  const [completed, setCompleted] = useState<Set<number>>(new Set())
  const [medicoProfile, setMedicoProfile] = useState<Awaited<ReturnType<typeof getMedicoProfile>>>(null)
  const [medicosDisponibles, setMedicosDisponibles] = useState<MedicoOpcion[]>([])
  const [cargandoMedicos, setCargandoMedicos] = useState(false)
  const { token } = useAuth()

  // Hook de alergias — se recalcula automáticamente cuando cambian los antecedentes
  const { verificarAlergia, tieneAlergias } = useMedicamentosAlergia(historia.antecedentes)

  useEffect(() => {
    if (!token) return
    const loadProfile = async () => {
      const { decodeJwt } = await import('@/shared/lib/auth/jwt')
      const payload = decodeJwt(token)
      if (!payload?.sub) return
      const profile = await getMedicoProfile(payload.sub)
      setMedicoProfile(profile)
    }
    loadProfile()
  }, [token])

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
    if (!admisionId || !pacienteId) return
    const cargar = async () => {
      setLoadingAdmision(true)
      try {
        const res = await admisionApi.getById(admisionId)
        const admision = res.data
        setHistoria(prev => ({
          ...prev,
          pacienteId,
          paciente: admision.paciente,
          numeroHC: admision.paciente?.num_identificacion || '',
        }))
        setControl(prev => ({ ...prev, admisionId }))
        toast.success(`Paciente cargado: ${admision.paciente?.nombres} ${admision.paciente?.apellidos}`)
      } catch {
        toast.error('No se pudo cargar la admisión')
      } finally {
        setLoadingAdmision(false)
      }
    }
    cargar()
  }, [admisionId, pacienteId])

  const setH = (field: keyof HistoriaClinica) => (value: string) =>
    setHistoria(prev => ({ ...prev, [field]: value }))
  const setC = (field: keyof ControlConsulta) => (value: string) =>
    setControl(prev => ({ ...prev, [field]: value }))

  const addAntecedente = () => setHistoria(prev => ({ ...prev, antecedentes: [...prev.antecedentes, { fecha: '', tipo: '', descripcion: '' }] }))
  const updateAntecedente = (i: number, field: keyof Antecedente, val: string) =>
    setHistoria(prev => { const list = [...prev.antecedentes]; list[i] = { ...list[i], [field]: val }; return { ...prev, antecedentes: list } })
  const removeAntecedente = (i: number) => setHistoria(prev => ({ ...prev, antecedentes: prev.antecedentes.filter((_, idx) => idx !== i) }))

  const addSolicitud = () => setControl(prev => ({ ...prev, solicitudes: [...prev.solicitudes, { codigo: '', descripcion: '', fechaHora: '', cantidad: '', observacion: '' }] }))
  const updateSolicitud = (i: number, field: keyof Solicitud, val: string) =>
    setControl(prev => { const list = [...prev.solicitudes]; list[i] = { ...list[i], [field]: val }; return { ...prev, solicitudes: list } })
  const removeSolicitud = (i: number) => setControl(prev => ({ ...prev, solicitudes: prev.solicitudes.filter((_, idx) => idx !== i) }))

  const VIAS_ADMINISTRACION = ['Oral', 'Ótica', 'Nasal', 'Oftálmica', 'Oral/Aerosol', 'Tópica', 'Intramuscular']

  const addFormula = () => setControl(prev => ({
    ...prev,
    formulasMedicas: [...prev.formulasMedicas, {
      codigo: '', descripcion: '', viaAdministracion: '',
      unidades: '', frecuencia: '', dias: '',
      dosis: '', cantidad: '', observacion: '', fechaHora: ''
    }]
  }))
  const updateFormula = (i: number, field: keyof FormulaMedica, val: string) =>
    setControl(prev => {
      const list = [...prev.formulasMedicas]
      const current = { ...list[i], [field]: val }
      const via = field === 'viaAdministracion' ? val : current.viaAdministracion
      const unidades = field === 'unidades' ? val : current.unidades
      const frecuencia = field === 'frecuencia' ? val : current.frecuencia
      const dias = field === 'dias' ? val : current.dias
      if (via === 'Tópica') {
        current.dosis = 'N/A'
        current.cantidad = '1'
      } else {
        if (unidades && frecuencia) current.dosis = `${unidades} unidad(es) cada ${frecuencia} hora(s)`
        const u = parseFloat(unidades), f2 = parseFloat(frecuencia), d = parseFloat(dias)
        if (!isNaN(u) && !isNaN(f2) && !isNaN(d) && f2 > 0)
          current.cantidad = String(Math.ceil(u * (d * 24 / f2)))
      }
      list[i] = current
      return { ...prev, formulasMedicas: list }
    })
  const removeFormula = (i: number) => setControl(prev => ({ ...prev, formulasMedicas: prev.formulasMedicas.filter((_, idx) => idx !== i) }))

  const addIndicacion = () => setControl(prev => ({ ...prev, indicaciones: [...prev.indicaciones, { fecha: '', descripcion: '' }] }))
  const updateIndicacion = (i: number, field: keyof Indicacion, val: string) =>
    setControl(prev => { const list = [...prev.indicaciones]; list[i] = { ...list[i], [field]: val }; return { ...prev, indicaciones: list } })
  const removeIndicacion = (i: number) => setControl(prev => ({ ...prev, indicaciones: prev.indicaciones.filter((_, idx) => idx !== i) }))

  const addJunta = () => {
    if (control.juntasMedicas.length >= 8) return
    setControl(prev => ({
      ...prev,
      juntasMedicas: [...prev.juntasMedicas, {
        medicoId: '', especialidadId: '', descripcion: '',
        fecha: new Date().toISOString().split('T')[0]
      }]
    }))
  }
  const updateJunta = (i: number, field: keyof JuntaMedica, val: string) =>
    setControl(prev => {
      const list = [...prev.juntasMedicas]
      list[i] = { ...list[i], [field]: val }
      return { ...prev, juntasMedicas: list }
    })
  const removeJunta = (i: number) =>
    setControl(prev => ({ ...prev, juntasMedicas: prev.juntasMedicas.filter((_, idx) => idx !== i) }))

  const nextStep = () => {
    setCompleted(prev => { const s = new Set(prev); s.add(step); return s })
    setStep(s => Math.min(s + 1, SECCIONES.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const prevStep = () => setStep(s => Math.max(s - 1, 0))

  const handleGuardar = async (cerrar: boolean) => {
    if (!desdeAdmision && !historia.pacienteNombre) { toast.error('El nombre del paciente es obligatorio'); return }
    if (!control.motivoConsulta) { toast.error('El motivo de consulta es obligatorio'); return }
    if (cerrar && !confirm('Cerrar esta historia? Una vez cerrada no podrá editarse.')) return
    setSaving(true)
    try {
      const medico = medicoProfile
      const p = historia.paciente
      const historiaParaGuardar: any = {
        ...historia,
        estado: 'GRABADA',
        numeroHC: p?.num_identificacion || historia.pacienteNumDoc || '',
        pacienteId: historia.pacienteId || null,
        sedeId: historia.sedeId || null,
        medicoId: historia.medicoId || null,
        pacienteNombre: p ? `${p.nombres} ${p.apellidos}`.trim() : historia.pacienteNombre || '',
        pacienteTipoDoc: p?.cod_tipo_identificacion || historia.pacienteTipoDoc || '',
        pacienteNumDoc: p?.num_identificacion || historia.pacienteNumDoc || '',
        pacienteFechaNacimiento: p?.fecha_nacimiento || historia.pacienteFechaNacimiento || '',
        pacienteEstrato: p?.estrato || historia.pacienteEstrato || '',
        paciente: undefined,
      }
      const resHistoria = await historiaApi.create(historiaParaGuardar)
      const historiaId = resHistoria.data.id!
      const juntasParaGuardar = control.juntasMedicas
        .filter(j => j.medicoId)
        .map(({ medicoNombre, especialidadNombre, ...j }) => j)
      const resControl = await controlApi.create(historiaId, {
        ...control,
        estado: cerrar ? 'CERRADA' : 'GRABADA',
        admisionId: control.admisionId || null,
        medicoId: medico?.medicoId || null,
        sedeId: control.sedeId || null,
        medicoNombre: medico ? `${medico.nombre} ${medico.apellido}`.trim() : '',
        medicoTipoDoc: medico?.tipoDoc || '',
        medicoNumDoc: medico?.numDoc || '',
        medicoRegistro: medico?.registroHash || '',
        medicoEspecialidad: medico?.especialidades?.[0] || '',
        juntasMedicas: juntasParaGuardar,
      } as any)

      // Guardar constancias vinculadas al control recién creado
      const savedControlId = resControl.data?.id
      if (savedControlId) {
        const tkn = tokenStorage.get()
        for (const constancia of (control.constancias || []).filter(c => c.tipo && c.detalle)) {
          try {
            await axios.post(
              `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/constancias`,
              { controlId: savedControlId, tipo: constancia.tipo, fecha: constancia.fecha,
                hora: constancia.hora, dias: constancia.dias || null,
                prorroga: constancia.prorroga, detalle: constancia.detalle },
              { headers: { Authorization: `Bearer ${tkn}` } }
            )
          } catch { /* continuar aunque falle una */ }
        }
      }

      if (cerrar) await historiaApi.cerrar(historiaId)
      toast.success(cerrar ? 'Historia cerrada correctamente' : 'Historia grabada correctamente')
      router.push('/hce')
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const renderSeccion = () => {
    switch (step) {
      case 0: return (
        <div>
          <SectionHeader icon={<User size={18} />} title="Identificación del Paciente" />
          {desdeAdmision ? (
            <>
              {loadingAdmision ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px', background: '#f0f7ff', borderRadius: 8, marginBottom: 16, border: '1px solid #e0effe' }}>
                  <Loader size={14} style={{ color: '#0072c8' }} />
                  <span style={{ fontSize: 13, color: '#0072c8' }}>Cargando datos de la admisión...</span>
                </div>
              ) : historia.paciente ? (
                <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: 20, marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle size={15} /> Paciente cargado desde admisión
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, fontSize: 13 }}>
                    <div><span style={{ color: '#64748b', fontSize: 11 }}>Nombre</span><br /><strong>{historia.paciente.nombres} {historia.paciente.apellidos}</strong></div>
                    <div><span style={{ color: '#64748b', fontSize: 11 }}>Documento</span><br /><strong>{historia.paciente.cod_tipo_identificacion} {historia.paciente.num_identificacion}</strong></div>
                    <div><span style={{ color: '#64748b', fontSize: 11 }}>Fecha Nacimiento</span><br /><strong>{historia.paciente.fecha_nacimiento || '—'}</strong></div>
                    <div><span style={{ color: '#64748b', fontSize: 11 }}>Estrato</span><br /><strong>{historia.paciente.estrato || '—'}</strong></div>
                  </div>
                  <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Sede" value={historia.sedeNombre || ''} onChange={setH('sedeNombre')} placeholder="Sede de atención" />
                    <Field label="Motivo inicial de apertura" value={historia.motivoConsultaInicial || ''} onChange={setH('motivoConsultaInicial')} placeholder="Motivo de apertura de historia" />
                  </div>
                </div>
              ) : (
                <div style={{ background: '#fee2e2', border: '1.5px solid #fca5a5', borderRadius: 10, padding: 16, marginBottom: 16 }}>
                  <div style={{ fontSize: 13, color: '#dc2626' }}>No se pudieron cargar los datos de la admisión.</div>
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 10, padding: 12, marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#92400e' }}>📝 Historia clínica manual — los datos del paciente se guardarán directamente en la historia.</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                <Field label="Nombre completo del Paciente" value={historia.pacienteNombre || ''} onChange={setH('pacienteNombre')} placeholder="Nombre completo" required />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
                  <div className="field-group">
                    <label className="field-label">Tipo Doc.</label>
                    <select className="field-input" value={historia.pacienteTipoDoc || ''} onChange={e => setH('pacienteTipoDoc')(e.target.value)}>
                      <option value="">Tipo</option>
                      <option value="CC">CC</option><option value="TI">TI</option>
                      <option value="CE">CE</option><option value="PA">PA</option>
                      <option value="RC">RC</option><option value="NIT">NIT</option>
                    </select>
                  </div>
                  <Field label="Número de Documento" value={historia.pacienteNumDoc || ''} onChange={setH('pacienteNumDoc')} placeholder="Número" required />
                </div>
                <Field label="Lugar de Nacimiento" value={historia.pacienteLugarNacimiento || ''} onChange={setH('pacienteLugarNacimiento')} placeholder="Ciudad" />
                <Field label="Fecha de Nacimiento" value={historia.pacienteFechaNacimiento || ''} onChange={setH('pacienteFechaNacimiento')} type="date" />
                <Field label="Estado Civil" value={historia.pacienteEstadoCivil || ''} onChange={setH('pacienteEstadoCivil')} placeholder="Ej: Unión libre" />
                <Field label="Edad" value={historia.pacienteEdad || ''} onChange={setH('pacienteEdad')} placeholder="Ej: 45 años" />
                <Field label="Ocupación" value={historia.pacienteOcupacion || ''} onChange={setH('pacienteOcupacion')} placeholder="Profesión u oficio" />
                <Field label="Sexo" value={historia.pacienteSexo || ''} onChange={setH('pacienteSexo')} placeholder="Femenino / Masculino" />
                <Field label="Ciudad" value={historia.pacienteCiudad || ''} onChange={setH('pacienteCiudad')} placeholder="Ciudad de residencia" />
                <Field label="Barrio" value={historia.pacienteBarrio || ''} onChange={setH('pacienteBarrio')} placeholder="Barrio" />
                <Field label="Dirección" value={historia.pacienteDireccion || ''} onChange={setH('pacienteDireccion')} placeholder="Dirección de residencia" />
                <Field label="Teléfono" value={historia.pacienteTelefono || ''} onChange={setH('pacienteTelefono')} placeholder="Número de contacto" />
                <Field label="Estrato / Tipo Afiliación" value={historia.pacienteEstrato || ''} onChange={setH('pacienteEstrato')} placeholder="Cotizante / Beneficiario..." />
                <Field label="Grupo Sanguíneo (GS-RH)" value={historia.pacienteGrupoSanguineo || ''} onChange={setH('pacienteGrupoSanguineo')} placeholder="Ej: O+" />
                <Field label="Acudiente" value={historia.pacienteAcudiente || ''} onChange={setH('pacienteAcudiente')} placeholder="Nombre del acudiente" />
                <Field label="Teléfono Acudiente" value={historia.pacienteTelefonoAcudiente || ''} onChange={setH('pacienteTelefonoAcudiente')} placeholder="Teléfono" />
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label="Empresa / ARL" value={historia.pacienteEmpresa || ''} onChange={setH('pacienteEmpresa')} placeholder="Ej: ARL - AXA COLPATRIA..." />
                </div>
                <Field label="Sede" value={historia.sedeNombre || ''} onChange={setH('sedeNombre')} placeholder="Ej: Sede Norte, Sede Sur" />
                <Field label="Motivo inicial de apertura" value={historia.motivoConsultaInicial || ''} onChange={setH('motivoConsultaInicial')} placeholder="Motivo de apertura" />
              </div>
            </>
          )}
        </div>
      )
      case 1: return (
        <div>
          <SectionHeader icon={<ClipboardList size={18} />} title="Motivo de Consulta y Enfermedad Actual" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Motivo de Consulta" value={control.motivoConsulta} onChange={setC('motivoConsulta')} type="textarea" rows={2} placeholder="Describe el motivo principal" required />
            <Field label="Enfermedad Actual" value={control.enfermedadActual} onChange={setC('enfermedadActual')} type="textarea" rows={8} placeholder="Descripción detallada, cronología, tratamientos previos..." />
          </div>
        </div>
      )
      case 2: return (
        <div>
          <SectionHeader icon={<Activity size={18} />} title="Revisión por Sistemas" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>Escriba "Normal" si no hay hallazgos.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Respiratorio','respiratorio'],['Piel y Anexos','pielAnexos'],
              ['Órganos de los Sentidos','organosSentidos'],['Osteomuscular','osteomuscular'],
              ['Cardiovascular','cardiovascular'],['Endocrino','endocrino'],
              ['Gastrointestinal','gastrointestinal'],['Psicosocial','psicosocial'],
              ['Genitourinario','genitourinario'],['Linfático','linfatico'],
              ['Neurológico','neurologico'],['Otro','otroSistema'],
            ].map(([label, field]) => (
              <Field key={field} label={label} value={(control as any)[field]} onChange={setC(field as keyof ControlConsulta)} placeholder="Normal" />
            ))}
          </div>
        </div>
      )
      case 3: return (
        <div>
          <SectionHeader icon={<FileText size={18} />} title="Antecedentes" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {historia.antecedentes.map((a, i) => (
              <div key={i} style={{
                border: `1.5px solid ${a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fca5a5' : 'var(--c-border)'}`,
                borderRadius: 10, padding: 16,
                background: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fff9f9' : '#f8fafc'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#dc2626' : 'var(--c-primary)' }}>
                    {a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '⚠ Alergia a Medicamentos' : `Antecedente #${i + 1}`}
                  </span>
                  <button className="btn-danger" onClick={() => removeAntecedente(i)}><Trash2 size={13} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Fecha" value={a.fecha || ''} onChange={v => updateAntecedente(i, 'fecha', v)} type="date" />
                  <div className="field-group">
                    <label className="field-label">Tipo</label>
                    <select className="field-input" value={a.tipo} onChange={e => updateAntecedente(i, 'tipo', e.target.value)}
                      style={a.tipo === 'ALERGIAS A MEDICAMENTOS' ? { borderColor: '#fca5a5' } : {}}>
                      <option value="">Seleccionar tipo...</option>
                      {['PATOLÓGICOS','QUIRÚRGICOS','MEDICAMENTOS EN USO','FAMILIARES','ALERGIAS A MEDICAMENTOS','OCULARES','ACTIVIDAD FÍSICA','TÓXICOS','OTRO','AYUDAS DIAGNÓSTICAS'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                {a.tipo === 'ALERGIAS A MEDICAMENTOS' ? (
                  <div>
                    <label className="field-label" style={{ color: '#dc2626' }}>Medicamentos alérgenos *</label>
                    <BuscadorAlergiaMedicamento
                      value={a.descripcion || ''}
                      onChange={(value) => updateAntecedente(i, 'descripcion', value)}
                    />
                  </div>
                ) : (
                  <Field label="Descripción" value={a.descripcion} onChange={v => updateAntecedente(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Descripción detallada..." />
                )}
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
            <Field label="Presión Arterial" value={control.presionArterial} onChange={v => {
              setC('presionArterial')(v)
              const partes = v.split('/')
              if (partes.length === 2) {
                const sis = parseFloat(partes[0]), dia = parseFloat(partes[1])
                if (!isNaN(sis) && !isNaN(dia)) setC('pam')(((sis + 2 * dia) / 3).toFixed(1))
              }
            }} placeholder="120/80" />
            <Field label="Pulso (lpm)" value={control.pulso} onChange={setC('pulso')} placeholder="72 lpm" />
            <Field label="Frec. Respiratoria (rpm)" value={control.frecuenciaRespiratoria} onChange={setC('frecuenciaRespiratoria')} placeholder="16 rpm" />
            <Field label="Temperatura (°C)" value={control.temperatura} onChange={setC('temperatura')} placeholder="36.5" />
            <Field label="Peso (kg)" value={control.peso} onChange={v => {
              setC('peso')(v)
              const p = parseFloat(v), t = parseFloat(control.talla)
              if (!isNaN(p) && !isNaN(t) && t > 0) setC('imc')((p / (t * t)).toFixed(1))
            }} placeholder="70" />
            <Field label="Talla (m)" value={control.talla} onChange={v => {
              setC('talla')(v)
              const p = parseFloat(control.peso), t = parseFloat(v)
              if (!isNaN(p) && !isNaN(t) && t > 0) setC('imc')((p / (t * t)).toFixed(1))
            }} placeholder="1.70" />
            <Field label="Saturación O₂ (%)" value={control.saturacion} onChange={setC('saturacion')} placeholder="95-100%" />
            <Field label="Escala de Dolor (0-10)" value={control.escalaDolor} onChange={v => {
              const num = parseInt(v)
              if (v === '' || (!isNaN(num) && num >= 0 && num <= 10)) setC('escalaDolor')(v)
            }} placeholder="0-10" />
            <div className="field-group">
              <label className="field-label">IMC (calculado)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.imc ? '#0072c8' : '#b0b9c8' }}>{control.imc ? `${control.imc} kg/m²` : '0'}</span>
                {control.imc && <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: parseFloat(control.imc) < 18.5 ? '#fef9c3' : parseFloat(control.imc) < 25 ? '#dcfce7' : parseFloat(control.imc) < 30 ? '#fed7aa' : '#fee2e2', color: parseFloat(control.imc) < 18.5 ? '#ca8a04' : parseFloat(control.imc) < 25 ? '#16a34a' : parseFloat(control.imc) < 30 ? '#ea580c' : '#dc2626' }}>{parseFloat(control.imc) < 18.5 ? 'Bajo peso' : parseFloat(control.imc) < 25 ? 'Normal' : parseFloat(control.imc) < 30 ? 'Sobrepeso' : 'Obesidad'}</span>}
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">PAM (calculada)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.pam ? '#0072c8' : '#b0b9c8' }}>{control.pam ? `${control.pam} mmHg` : '0'}</span>
                {control.pam && <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: parseFloat(control.pam) < 70 ? '#fee2e2' : parseFloat(control.pam) <= 100 ? '#dcfce7' : '#fee2e2', color: parseFloat(control.pam) < 70 ? '#dc2626' : parseFloat(control.pam) <= 100 ? '#16a34a' : '#dc2626' }}>{parseFloat(control.pam) < 70 ? 'Baja' : parseFloat(control.pam) <= 100 ? 'Normal' : 'Alta'}</span>}
              </div>
            </div>
          </div>
        </div>
      )
      case 5: return (
        <div>
          <SectionHeader icon={<Stethoscope size={18} />} title="Hallazgos Examen Físico" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>Escriba "Normal" si no hay hallazgos.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Cabeza','cabeza'],['Abdomen','abdomen'],['Ojos','ojos'],['Pelvis','pelvis'],
              ['Oídos','oidos'],['Tacto Rectal','tactoRectal'],['Nariz','nariz'],
              ['Genitourinario','genitourinarioExamen'],['Boca','boca'],
              ['Extremidades Superiores','extremidadesSuperiores'],['Garganta','garganta'],
              ['Cuello','cuello'],['Tórax','torax'],['Espalda','espalda'],
              ['Corazón','corazon'],['Piel','pielExamen'],['Pulmón','pulmon'],
              ['Endocrino','endocrinoExamen'],['Sistema Nervioso','sistemaNervioso'],
            ].map(([label, field]) => (
              <Field key={field} label={label} value={(control as any)[field]} onChange={setC(field as keyof ControlConsulta)} placeholder="Normal" />
            ))}
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Extremidades Inferiores" value={control.extremidadesInferiores} onChange={setC('extremidadesInferiores')} type="textarea" rows={4} placeholder="Describa hallazgos detallados..." />
            </div>
          </div>
        </div>
      )
      case 6: return (
        <div>
          <SectionHeader icon={<FlaskConical size={18} />} title="Evaluación Paraclínicos y Diagnóstico" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Evaluación Paraclínicos" value={control.evaluacionParaclinicos} onChange={setC('evaluacionParaclinicos')} type="textarea" rows={3} placeholder="Resultados de exámenes..." />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
              <BuscadorCIE10 codigoValue={control.codigoDx} descripcionValue={control.descripcionDx}
                onSelect={(codigo, descripcion) => { setC('codigoDx')(codigo); setC('descripcionDx')(descripcion) }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Tipo de Diagnóstico" value={control.tipoDx} onChange={setC('tipoDx')} placeholder="Confirmado, Impresión..." />
              <div className="field-group">
                <label className="field-label">Finalidad de Consulta (RIPS)</label>
                <select className="field-input" value={control.finalidadConsulta || ''} onChange={e => setC('finalidadConsulta')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="11">11 - Valoración integral para promoción y mantenimiento</option>
                  <option value="12">12 - Detección temprana de enfermedad general</option>
                  <option value="13">13 - Detección temprana de enfermedad laboral</option>
                  <option value="14">14 - Protección específica</option>
                  <option value="15">15 - Diagnóstico</option>
                  <option value="16">16 - Tratamiento</option>
                  <option value="17">17 - Rehabilitación</option>
                  <option value="18">18 - Paliación</option>
                  <option value="19">19 - Planificación familiar y anticoncepción</option>
                  <option value="20">20 - Promoción y apoyo a la lactancia materna</option>
                </select>
              </div>
              <Field label="Diagnóstico Clínico" value={control.diagnosticoClinico} onChange={setC('diagnosticoClinico')} placeholder="Ej: Tobillo izquierdo" />
              <div className="field-group">
                <label className="field-label">Causa Externa (RIPS)</label>
                <select className="field-input" value={control.causaExterna || ''} onChange={e => setC('causaExterna')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="01">01 - Accidente de trabajo</option>
                  <option value="02">02 - Accidente de tránsito</option>
                  <option value="03">03 - Accidente en recreación o deporte</option>
                  <option value="04">04 - Accidente en el hogar</option>
                  <option value="05">05 - Lesión por agresión</option>
                  <option value="06">06 - Lesión auto infligida</option>
                  <option value="11">11 - Enfermedad general</option>
                  <option value="12">12 - Enfermedad laboral</option>
                  <option value="13">13 - Otra</option>
                </select>
              </div>
            </div>
            <Field label="Análisis y Plan" value={control.analisisPlan} onChange={setC('analisisPlan')} type="textarea" rows={6} placeholder="Análisis clínico y plan de manejo..." />
          </div>
        </div>
      )
      case 7: return (
        <div>
          <SectionHeader icon={<ClipboardList size={18} />} title="Solicitudes" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {control.solicitudes.map((s, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Solicitud #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeSolicitud(i)}><Trash2 size={13} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Código" value={s.codigo} onChange={v => updateSolicitud(i, 'codigo', v)} placeholder="Ej: 890243" />
                  <Field label="Fecha y Hora" value={s.fechaHora} onChange={v => updateSolicitud(i, 'fechaHora', v)} placeholder="DD/MM/AAAA HH:MM" />
                  <Field label="Cantidad" value={s.cantidad} onChange={v => updateSolicitud(i, 'cantidad', v)} placeholder="1" />
                </div>
                <Field label="Descripción" value={s.descripcion} onChange={v => updateSolicitud(i, 'descripcion', v)} placeholder="Servicio solicitado" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Observación" value={s.observacion} onChange={v => updateSolicitud(i, 'observacion', v)} type="textarea" rows={2} placeholder="Observaciones adicionales..." />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addSolicitud} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar solicitud</button>
          </div>
        </div>
      )
      case 8: return (
        <div>
          <SectionHeader icon={<Pill size={18} />} title="Fórmulas Médicas" />

          {/* Banner de alerta de alergias */}
          {tieneAlergias && (
            <div style={{
              display: 'flex', gap: 10, alignItems: 'flex-start',
              background: '#fef2f2', border: '1.5px solid #fca5a5',
              borderRadius: 10, padding: '12px 16px', marginBottom: 16,
              fontSize: 13, color: '#dc2626',
            }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Paciente con alergias a medicamentos registradas.</strong>
                <div style={{ fontWeight: 400, marginTop: 2 }}>
                  Los medicamentos que contengan los alérgenos serán marcados. Verifique antes de formular.
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {control.formulasMedicas.map((f, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Medicamento #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeFormula(i)}><Trash2 size={13} /></button>
                </div>

                {/* Buscador — autocompleta código */}
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Medicamento *</label>
                  <BuscadorMedicamento
                    value={f.descripcion}
                    onChange={(descripcion, med) => {
                      updateFormula(i, 'descripcion', descripcion)
                      if (med?.registro_invima) updateFormula(i, 'codigo', med.registro_invima)
                    }}
                    verificarAlergia={verificarAlergia}
                  />
                </div>

                {/* Código + Vía de administración */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div className="field-group">
                    <label className="field-label">Código (Reg. INVIMA)</label>
                    <input className="field-input" readOnly value={f.codigo || ''}
                      placeholder="Se completa automáticamente"
                      style={{ background: '#f0f7ff', color: '#0072c8', fontWeight: 600 }} />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Vía de Administración *</label>
                    <select className="field-input" value={f.viaAdministracion || ''}
                      onChange={e => updateFormula(i, 'viaAdministracion', e.target.value)}>
                      <option value="">Seleccionar...</option>
                      {VIAS_ADMINISTRACION.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                </div>

                {/* Unidades + Frecuencia + Días */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Unidades" value={f.unidades || ''}
                    onChange={v => updateFormula(i, 'unidades', v)} placeholder="Ej: 1"
                    disabled={f.viaAdministracion === 'Tópica'} />
                  <Field label="Frecuencia (horas)" value={f.frecuencia || ''}
                    onChange={v => updateFormula(i, 'frecuencia', v)} placeholder="Ej: 8"
                    disabled={f.viaAdministracion === 'Tópica'} />
                  <Field label="Días" value={f.dias || ''}
                    onChange={v => updateFormula(i, 'dias', v)} placeholder="Ej: 10"
                    disabled={f.viaAdministracion === 'Tópica'} />
                </div>

                {/* Dosis + Cantidad — calculados */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div className="field-group">
                    <label className="field-label">Dosis (calculada)</label>
                    <input className="field-input" readOnly value={f.dosis || ''}
                      placeholder="Se calcula automáticamente"
                      style={{
                        background: f.viaAdministracion === 'Tópica' ? '#fef9c3' : '#f0f7ff',
                        color: f.viaAdministracion === 'Tópica' ? '#92400e' : '#0072c8',
                        fontWeight: 600
                      }} />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Cantidad (calculada)</label>
                    <input className="field-input" readOnly value={f.cantidad || ''}
                      placeholder="Se calcula automáticamente"
                      style={{
                        background: f.viaAdministracion === 'Tópica' ? '#fef9c3' : '#f0f7ff',
                        color: f.viaAdministracion === 'Tópica' ? '#92400e' : '#0072c8',
                        fontWeight: 600
                      }} />
                  </div>
                </div>

                {f.viaAdministracion === 'Tópica' && (
                  <div style={{ fontSize: 11, color: '#92400e', background: '#fef9c3',
                    borderRadius: 6, padding: '4px 10px', marginBottom: 10, fontWeight: 600 }}>
                    Vía Tópica: dosis = N/A y cantidad = 1 (valores fijos)
                  </div>
                )}

                <Field label="Observación" value={f.observacion}
                  onChange={v => updateFormula(i, 'observacion', v)}
                  placeholder="Instrucciones adicionales" />
              </div>
            ))}
            <button className="btn-secondary" onClick={addFormula} style={{ alignSelf: 'flex-start' }}>
              <Plus size={15} /> Agregar medicamento
            </button>
          </div>
        </div>
      )
      case 9: return (
        <div>
          <SectionHeader icon={<FileText size={18} />} title="Indicaciones" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {control.indicaciones.map((ind, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Indicación #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeIndicacion(i)}><Trash2 size={13} /></button>
                </div>
                <Field label="Fecha" value={ind.fecha || ''} onChange={v => updateIndicacion(i, 'fecha', v)} placeholder="DD/MM/AAAA HH:MM" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Descripción" value={ind.descripcion} onChange={v => updateIndicacion(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Texto de la indicación..." />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addIndicacion} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar indicación</button>
          </div>
        </div>
      )
      case 10: return (
        <div>
          <SectionHeader icon={<Stethoscope size={18} />} title="Junta Médica" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>
            Registra los médicos que participarán en el tratamiento del paciente (máximo 8).
            El médico que firma la historia es el médico logueado y se registra automáticamente.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {control.juntasMedicas.map((j, i) => {
              const medicoSel = medicosDisponibles.find(m => m.id === j.medicoId)
              return (
                <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Médico #{i + 1}</span>
                    <button className="btn-danger" onClick={() => removeJunta(i)}><Trash2 size={13} /></button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div className="field-group">
                      <label className="field-label">Médico *</label>
                      <select className="field-input" value={j.medicoId}
                        onChange={e => {
                          const m = medicosDisponibles.find(x => x.id === e.target.value)
                          updateJunta(i, 'medicoId', e.target.value)
                          updateJunta(i, 'medicoNombre', m?.nombreCompleto || '')
                          updateJunta(i, 'especialidadId', '')
                          updateJunta(i, 'especialidadNombre', '')
                        }}>
                        <option value="">{cargandoMedicos ? 'Cargando...' : 'Seleccionar médico...'}</option>
                        {medicosDisponibles.map(m => (
                          <option key={m.id} value={m.id}>{m.nombreCompleto} — Reg. {m.registro}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Especialidad *</label>
                      <select className="field-input" value={j.especialidadId}
                        onChange={e => {
                          const esp = medicoSel?.especialidades.find(x => x.id === e.target.value)
                          updateJunta(i, 'especialidadId', e.target.value)
                          updateJunta(i, 'especialidadNombre', esp?.especialidad || '')
                        }}
                        disabled={!medicoSel || medicoSel.especialidades.length === 0}>
                        <option value="">{!medicoSel ? 'Seleccione un médico primero' : 'Seleccionar especialidad...'}</option>
                        {medicoSel?.especialidades.map(esp => (
                          <option key={esp.id} value={esp.id}>{esp.especialidad}</option>
                        ))}
                      </select>
                    </div>
                    <Field label="Fecha" value={j.fecha} type="date" onChange={v => updateJunta(i, 'fecha', v)} />
                  </div>
                  <Field label="Descripción / Observaciones" value={j.descripcion}
                    onChange={v => updateJunta(i, 'descripcion', v)}
                    type="textarea" rows={3}
                    placeholder="Motivo de la junta, observaciones del médico..." />
                </div>
              )
            })}
            {control.juntasMedicas.length < 8 && (
              <button className="btn-secondary" onClick={addJunta} style={{ alignSelf: 'flex-start' }}>
                <Plus size={15} /> Agregar médico a la junta
              </button>
            )}
            {control.juntasMedicas.length === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--c-muted)', background: 'white', borderRadius: 10, border: '1.5px dashed #e0effe' }}>
                <Stethoscope size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                <div style={{ fontSize: 13 }}>No hay médicos en junta</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Agrega médicos si el paciente requiere atención multidisciplinaria</div>
              </div>
            )}
          </div>
          <div style={{ marginTop: 24, padding: 20, background: 'linear-gradient(135deg, #f0f7ff, #e0effe)', borderRadius: 12, border: '1.5px solid #b9dffd' }}>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15, marginBottom: 12, color: 'var(--c-primary)' }}>✓ Resumen</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
              <div><strong>Paciente:</strong> {historia.paciente ? `${historia.paciente.nombres} ${historia.paciente.apellidos}` : historia.pacienteNombre || '—'}</div>
              <div><strong>Diagnóstico:</strong> {control.codigoDx} {control.descripcionDx}</div>
              <div><strong>Médico firmante:</strong> {medicoProfile ? `${medicoProfile.nombre} ${medicoProfile.apellido}` : '—'}</div>
              <div><strong>Médicos en junta:</strong> {control.juntasMedicas.length}</div>
              <div><strong>Antecedentes:</strong> {historia.antecedentes.length}</div>
              <div><strong>Medicamentos:</strong> {control.formulasMedicas.length}</div>
            </div>
          </div>
        </div>
      )
      case 11: return (
        <div>
          <SectionHeader icon={<FileText size={18} />} title="Constancias" />
          <SectionConstancias
            controlId={control.id || ''}
            constancias={control.constancias || []}
            onChange={lista => setControl(prev => ({ ...prev, constancias: lista }))}
            paciente={{
              numeroHC: historia.paciente?.num_identificacion || historia.pacienteNumDoc || '',
              nombre: historia.paciente
                ? `${historia.paciente.nombres} ${historia.paciente.apellidos}`
                : historia.pacienteNombre || '',
              tipoDoc: historia.paciente?.cod_tipo_identificacion || historia.pacienteTipoDoc || '',
              numDoc: historia.paciente?.num_identificacion || historia.pacienteNumDoc || '',
              fechaNacimiento: historia.paciente?.fecha_nacimiento || historia.pacienteFechaNacimiento || '',
              edad: historia.pacienteEdad || '',
              sexo: historia.pacienteSexo || '',
              ciudad: historia.pacienteCiudad || '',
              barrio: historia.pacienteBarrio || '',
              direccion: historia.pacienteDireccion || '',
              telefono: historia.pacienteTelefono || '',
              ocupacion: historia.pacienteOcupacion || '',
              estadoCivil: historia.pacienteEstadoCivil || '',
              estrato: historia.pacienteEstrato || '',
              empresa: historia.pacienteEmpresa || '',
            }}
            medico={{
              nombre: medicoProfile ? `${medicoProfile.nombre} ${medicoProfile.apellido}` : '',
              registro: medicoProfile?.registroHash || '',
              especialidad: medicoProfile?.especialidad || '',
              tipoDoc: medicoProfile?.tipoDoc || '',
              numDoc: medicoProfile?.numDoc || '',
            }}
            control={{
              codigoDx: control.codigoDx || '',
              descripcionDx: control.descripcionDx || '',
              causaExterna: control.causaExterna || '',
              admisionId: control.admisionId || '',
            }}
          />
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
            <Link href="/hce" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--c-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none', marginBottom: 12 }}><ArrowLeft size={16} /> Volver</Link>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 16 }}>
              {desdeAdmision ? 'Nueva Historia — Desde Admisión' : 'Nueva Historia — Manual'}
              {historia.paciente && <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-muted)', marginLeft: 8 }}>· {historia.paciente.nombres} {historia.paciente.apellidos}</span>}
            </div>
            <span style={{ fontSize: 11, color: 'var(--c-muted)' }}>Sección {step + 1} de {SECCIONES.length}</span>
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
                  <button className="btn-secondary" onClick={() => handleGuardar(false)} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Save size={15} />{saving ? 'Guardando…' : 'Grabar Historia'}
                  </button>
                  <button className="btn-primary" onClick={() => handleGuardar(true)} disabled={saving} style={{ background: 'linear-gradient(135deg, #059669, #10b981)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle size={15} />{saving ? 'Cerrando…' : 'Guardar y Cerrar'}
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

export default function NuevaHistoriaPage() {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>Cargando...</div>}>
      <NuevaHistoriaContent />
    </Suspense>
  )
}