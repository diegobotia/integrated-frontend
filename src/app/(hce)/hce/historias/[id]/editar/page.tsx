'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  HistoriaClinica, ControlConsulta, Antecedente,
  Solicitud, FormulaMedica, Indicacion, MedicoOpcion, JuntaMedica, TipoAtencion, InsumoItem,
} from '@/features/hce/types/historia'
import axios from 'axios'
import { tokenStorage } from '@/shared/services/httpClient'
import { historiaApi, controlApi, medicoApi, terapiaApi } from '@/features/hce/lib/api'
import { Field } from '@/features/hce/components/Field'
import toast from 'react-hot-toast'
import {
  User, Activity, ClipboardList, Stethoscope, FlaskConical,
  Pill, FileText, ChevronLeft, ChevronRight, Save, Plus, Trash2,
  ArrowLeft, CheckCircle, Eye, AlertTriangle
} from 'lucide-react'
import { BuscadorMedicamento } from '@/features/hce/components/BuscadorMedicamento'
import { BuscadorInsumo } from '@/features/hce/components/BuscadorInsumo'
import { BuscadorAlergiaMedicamento } from '@/features/hce/components/BuscadorAlergiaMedicamento'
import { SectionConstancias } from '@/features/hce/components/SectionConstancias'
import { DiagnosticosMultiples } from '@/features/hce/components/DiagnosticosMultiples'
import { useMedicamentosAlergia } from '@/features/hce/lib/UseMedicamentosAlergia'
import { AlertasClinicas } from '@/features/hce/components/AlertasClinicas'
import { ConsultasAnterioresPanel } from '@/features/hce/components/ConsultasAnterioresPanel'
import { ConsultarAntecedentesHistorias } from '@/features/hce/components/ConsultarAntecedentesHistorias'
import { SectionTerapia } from '@/features/hce/components/SectionTerapia'
import { SectionPlanCasero } from '@/features/hce/components/SectionPlanCasero'
import { SectionAdjuntos } from '@/features/hce/components/SectionAdjuntos'
import { NotasAclaratoriasView } from '@/features/hce/components/NotasAclaratoriasView'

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
  { id: 11, label: 'Constancias',           icon: FileText },
  { id: 12, label: 'Plan Casero',           icon: ClipboardList },
  { id: 13, label: 'Adjuntos',              icon: FileText },
]

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="section-header">
      <div className="section-header-icon">{icon}</div>
      <div className="section-header-title">{title}</div>
    </div>
  )
}

const TIPOS_ATENCION: { value: TipoAtencion; label: string }[] = [
  { value: 'CONSULTA', label: 'Consulta' },
  { value: 'CONTROL', label: 'Control' },
  { value: 'EVOLUCION', label: 'Evolucion' },
  { value: 'PROCEDIMIENTO', label: 'Procedimiento' },
  { value: 'BLOQUEO', label: 'Bloqueo' },
  { value: 'JUNTA_MEDICA', label: 'Junta medica' },
  { value: 'RESULTADO_EXAMEN', label: 'Resultado de examen' },
  { value: 'TERAPIA_FISICA', label: 'Terapia fisica' },
  { value: 'TERAPIA_OCUPACIONAL', label: 'Terapia ocupacional' },
]

function esTerapia(tipo?: string) {
  return tipo === 'TERAPIA_FISICA' || tipo === 'TERAPIA_OCUPACIONAL'
}

function esProcedimiento(tipo?: string) {
  return tipo === 'PROCEDIMIENTO' || tipo === 'BLOQUEO'
}

function calcularEdad(fechaNacimiento: string): string {
  if (!fechaNacimiento) return ''
  const hoy = new Date()
  const nacimiento = new Date(fechaNacimiento)
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mesActual = hoy.getMonth() - nacimiento.getMonth()
  if (mesActual < 0 || (mesActual === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--
  }
  return `${edad} años`
}

function validarObligatorios(historia: HistoriaClinica, control: ControlConsulta, setStep: (step: number) => void) {
  return true
  if (!historia.pacienteNombre) { toast.error('El nombre del paciente es obligatorio'); setStep(0); return false }
  if (!control.motivoConsulta) { toast.error('El motivo de consulta es obligatorio'); setStep(1); return false }
  if (esProcedimiento(control.tipoAtencion) && !control.descripcionProcedimiento) { toast.error('La descripción del procedimiento es obligatoria'); setStep(1); return false }
  if (esProcedimiento(control.tipoAtencion) && !control.complicaciones) { toast.error('Las complicaciones son obligatorias'); setStep(1); return false }
  return true
}
void validarObligatorios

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
  const doc = historia.paciente?.numIdentificacion || historia.paciente?.num_identificacion || historia.pacienteNumDoc || ''
  const tieneInfo = historia.pacienteNombre || control.motivoConsulta || control.codigoDx
  return (
    <aside style={{ width: 260, flexShrink: 0 }}>
      <div style={{ position: 'sticky', top: 88, background: 'white', border: '1.5px solid #e0effe', borderRadius: 12, overflow: 'hidden', maxHeight: 'calc(100vh - 380px)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Eye size={14} color="white" />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>Previsualización — Editando</span>
        </div>
        <div style={{ background: '#f8fafc', borderBottom: '1px solid #e0effe', padding: '10px 14px', textAlign: 'center', flexShrink: 0 }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#1a2234', textTransform: 'uppercase', lineHeight: 1.4 }}>Centro Integral de Rehabilitación del Sur S.A.S</div>
          <div style={{ fontSize: 9, fontWeight: 700, color: '#0072c8', marginTop: 4, textTransform: 'uppercase' }}>Historia Clínica Ambulatorio</div>
        </div>
        <div style={{ overflowY: 'auto', padding: '12px 14px', flex: 1 }}>
          {!tieneInfo ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8' }}>
              <FileText size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
              <div style={{ fontSize: 11 }}>Los cambios aparecerán aquí</div>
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
                <PreviewSection title="Diagnóstico">
                  <div style={{ background: '#eff6ff', borderRadius: 6, padding: '6px 8px', border: '1px solid #bfdbfe' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8' }}>{control.codigoDx} {control.descripcionDx}</div>
                  </div>
                </PreviewSection>
              )}
              {(historia.antecedentes?.length ?? 0) > 0 && (
                <PreviewSection title={`Antecedentes (${historia.antecedentes.length})`}>
                  {historia.antecedentes.slice(0, 3).map((a, i) => (
                    <div key={i} style={{ background: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fef2f2' : '#f8fafc', borderRadius: 6, padding: '5px 8px', marginBottom: 5, border: `1px solid ${a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#fca5a5' : '#e2e8f0'}` }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: a.tipo === 'ALERGIAS A MEDICAMENTOS' ? '#dc2626' : '#0072c8' }}>{a.tipo}</div>
                      {a.descripcion && <div style={{ fontSize: 10, color: '#475569' }}>{a.descripcion.slice(0, 60)}{a.descripcion.length > 60 ? '...' : ''}</div>}
                    </div>
                  ))}
                </PreviewSection>
              )}
              {(control.juntasMedicas?.length ?? 0) > 0 && (
                <PreviewSection title={`Juntas Médicas (${control.juntasMedicas.length})`}>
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
          <div style={{ fontSize: 9, color: '#ea580c', textAlign: 'center', fontWeight: 600 }}>Modo edición — cambios no guardados</div>
        </div>
      </div>
      <ConsultasAnterioresPanel
        pacienteId={historia.paciente?.id || historia.pacienteId}
        controlActualId={control.id}
      />
      <ConsultarAntecedentesHistorias documentoInicial={doc} />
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
  const ultimoGuardado = useRef<{ historia: HistoriaClinica; control: ControlConsulta } | null>(null)

  // Hook de alergias
  const { verificarAlergia, tieneAlergias } = useMedicamentosAlergia(historia?.antecedentes ?? [])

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
        if (false && h.estado === 'CERRADA') {
          toast.error('Esta historia está cerrada y no puede editarse.')
          router.push('/hce')
          return
        }
        h.antecedentes = h.antecedentes ?? []
        setHistoria(h)
        if (h.estado === 'CERRADA') {
          setControl({
            solicitudes: [], formulasMedicas: [], insumos: [], indicaciones: [], juntasMedicas: [],
            constancias: [], diagnosticos: [], evolucionesTerapia: [],
            tipoAtencion: 'CONSULTA',
            motivoConsulta: '', enfermedadActual: '', finalidadConsulta: '', causaExterna: '',
            codigoDx: '', descripcionDx: '', tipoDx: '', diagnosticoClinico: '',
            evaluacionParaclinicos: '', analisisPlan: '',
            presionArterial: '', pulso: '', frecuenciaRespiratoria: '', temperatura: '',
            peso: '', talla: '', saturacion: '', escalaDolor: '', imc: '', pam: '',
            medicoTipoDoc: '', medicoNumDoc: '', medicoNombre: '', medicoRegistro: '', medicoEspecialidad: '',
          } as any)
          return
        }
        const resC = await controlApi.getByHistoria(id)
        const controles: ControlConsulta[] = resC.data
        if (controles.length > 0) {
          const c = controles[0]
          c.solicitudes = c.solicitudes ?? []
          c.formulasMedicas = c.formulasMedicas ?? []
          c.insumos = c.insumos ?? []
          c.indicaciones = c.indicaciones ?? []
          c.juntasMedicas = c.juntasMedicas ?? []
          c.constancias = c.constancias ?? []
          c.evolucionesTerapia = c.evolucionesTerapia ?? []
          c.diagnosticos = (c.diagnosticos?.length ? c.diagnosticos : (
            c.codigoDx && c.descripcionDx
              ? [{ codigo: c.codigoDx, descripcion: c.descripcionDx, esPrincipal: true, orden: 0 }]
              : []
          ))
          c.tipoAtencion = c.tipoAtencion || 'CONSULTA'
          // Cargar constancias desde el backend
          try {
            const tkn = tokenStorage.get()
            const resConst = await axios.get(
              `${process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'}/api/constancias/control/${c.id}`,
              { headers: { Authorization: `Bearer ${tkn}` } }
            )
            c.constancias = resConst.data.map((x: any) => ({
              id: x.id,
              controlId: c.id,
              tipo: x.tipo || '',
              fecha: x.fecha || '',
              hora: x.hora ? x.hora.slice(0,5) : '',
              dias: x.dias ? String(x.dias) : '',
              prorroga: x.prorroga || false,
              detalle: x.detalle || '',
            }))
          } catch { c.constancias = [] }
          setControl(c)
          ultimoGuardado.current = { historia: h, control: c }
        } else {
          const controlInicial = {
            solicitudes: [], formulasMedicas: [], indicaciones: [], juntasMedicas: [],
            tipoAtencion: 'CONSULTA',
            motivoConsulta: '', enfermedadActual: '', finalidadConsulta: '', causaExterna: '',
            codigoDx: '', descripcionDx: '', tipoDx: '', diagnosticoClinico: '',
            evaluacionParaclinicos: '', analisisPlan: '',
            presionArterial: '', pulso: '', frecuenciaRespiratoria: '', temperatura: '',
            peso: '', talla: '', saturacion: '', escalaDolor: '', imc: '', pam: '',
            medicoTipoDoc: '', medicoNumDoc: '', medicoNombre: '', medicoRegistro: '', medicoEspecialidad: '',
          } as any
          setControl(controlInicial)
          ultimoGuardado.current = { historia: h, control: controlInicial }
        }
      } catch {
        toast.error('No se encontró la historia clínica.')
        router.push('/hce')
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
  const setDiagnosticos = (diagnosticos: ControlConsulta['diagnosticos']) =>
    setControl(prev => prev ? ({
      ...prev,
      diagnosticos,
      codigoDx: diagnosticos[0]?.codigo || '',
      descripcionDx: diagnosticos[0]?.descripcion || '',
    }) : prev)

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

  const VIAS_ADMINISTRACION = ['Oral', 'Ótica', 'Nasal', 'Oftálmica', 'Oral/Aerosol', 'Tópica', 'Intramuscular']

  const addFormula = () =>
    setControl(prev => prev ? ({
      ...prev,
      formulasMedicas: [...(prev.formulasMedicas ?? []), {
        codigo: '', descripcion: '', viaAdministracion: '',
        unidades: '', frecuencia: '', dias: '',
        dosis: '', cantidad: '', observacion: '', fechaHora: ''
      }]
    }) : prev)
  const updateFormula = (i: number, field: keyof FormulaMedica, val: string) =>
    setControl(prev => {
      if (!prev) return prev
      const list = [...(prev.formulasMedicas ?? [])]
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
  const removeFormula = (i: number) =>
    setControl(prev => prev ? ({ ...prev, formulasMedicas: (prev.formulasMedicas ?? []).filter((_, idx) => idx !== i) }) : prev)

  const addInsumo = () =>
    setControl(prev => prev ? ({ ...prev, insumos: [...(prev.insumos ?? []), { nombre: '', cantidad: '', observacion: '' }] }) : prev)
  const updateInsumo = (i: number, field: keyof InsumoItem, val: string) =>
    setControl(prev => {
      if (!prev) return prev
      const list = [...(prev.insumos ?? [])]
      list[i] = { ...list[i], [field]: val }
      return { ...prev, insumos: list }
    })
  const removeInsumo = (i: number) =>
    setControl(prev => prev ? ({ ...prev, insumos: (prev.insumos ?? []).filter((_, idx) => idx !== i) }) : prev)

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
        medicoId: '', especialidadId: '', descripcion: '',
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
    if (saving) return
    const snapshot = { historia, control }
    const huboCambios = JSON.stringify(snapshot) !== JSON.stringify(ultimoGuardado.current)
    if (!huboCambios) {
      toast('No hay cambios nuevos para guardar')
      router.push('/hce')
      return
    }
    setSaving(true)
    try {
      await historiaApi.update(id, { ...historia, estado: 'GRABADA' })
      if (control.id) await controlApi.update(control.id, { ...control, estado: 'GRABADA' } as any)
      if (control.id && esTerapia(control.tipoAtencion) && (control.evolucionesTerapia || []).length) {
        for (const evolucion of (control.evolucionesTerapia || [])) {
          const payload = { ...evolucion, controlId: control.id, tipo: control.tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'OCUPACIONAL' : 'FISICA' } as any
          if (evolucion.id) await terapiaApi.update(evolucion.id, payload)
          else await terapiaApi.create(payload)
        }
      }
      toast.success('Historia grabada. Puedes seguir editándola.')
      ultimoGuardado.current = snapshot
      router.push('/hce')
    } catch {
      toast.error('Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  const handleGuardarYCerrar = async () => {
    if (!historia || !control) return
    if (!historia.pacienteNombre) { toast.error('El nombre del paciente es obligatorio'); return }
    if (!confirm('¿Cerrar esta historia clínica? Una vez cerrada no podrá editarse.')) return
    setSaving(true)
    try {
      await historiaApi.update(id, { ...historia, estado: 'CERRADA' })
      if (control.id) await controlApi.update(control.id, { ...control, estado: 'CERRADA' } as any)
      if (control.id && esTerapia(control.tipoAtencion) && (control.evolucionesTerapia || []).length) {
        for (const evolucion of (control.evolucionesTerapia || [])) {
          const payload = { ...evolucion, controlId: control.id, tipo: control.tipoAtencion === 'TERAPIA_OCUPACIONAL' ? 'OCUPACIONAL' : 'FISICA' } as any
          if (evolucion.id) await terapiaApi.update(evolucion.id, payload)
          else await terapiaApi.create(payload)
        }
      }
      await historiaApi.cerrar(id)
      if (control.id) await controlApi.cerrar(control.id)
      toast.success('Historia clínica cerrada y guardada definitivamente.')
      router.push('/hce')
    } catch {
      toast.error('Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--c-muted)' }}>
      Cargando historia clínica...
    </div>
  )
  if (!historia || !control) return null
  if (historia.estado === 'CERRADA') {
    return <NotasAclaratoriasView historia={historia} medicoNombre={control.medicoNombre} />
  }

  const renderSeccion = () => {
    if (esTerapia(control.tipoAtencion) && step >= 2 && step <= 5) {
      return (
        <SectionTerapia
          tipoAtencion={control.tipoAtencion!}
          value={control.evolucionesTerapia}
          onChange={evolucionesTerapia => setControl(prev => prev ? ({ ...prev, evolucionesTerapia }) : prev)}
          controlId={control.id}
          profesionalNombre={control.medicoNombre || ''}
          profesionalRegistro={control.medicoRegistro || ''}
          diagnosticoPrincipal={[control.codigoDx, control.descripcionDx].filter(Boolean).join(' - ')}
          historia={historia}
        />
      )
    }
    switch (step) {
      case 0: return (
        <div>
          <SectionHeader icon={<User size={18} />} title="Identificación del Paciente" />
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
              <Field label="Número de Documento" value={historia.pacienteNumDoc || ''} onChange={setH('pacienteNumDoc')} placeholder="Número" />
            </div>
            <Field label="Lugar de Nacimiento" value={historia.pacienteLugarNacimiento || ''} onChange={setH('pacienteLugarNacimiento')} placeholder="Ciudad" />
            <Field label="Fecha de Nacimiento" value={historia.pacienteFechaNacimiento || ''} onChange={v => { setH('pacienteFechaNacimiento')(v); setH('pacienteEdad')(calcularEdad(v)) }} type="date" />
            <div className="field-group">
              <label className="field-label">Estado Civil</label>
              <select className="field-input" value={historia.pacienteEstadoCivil || ''} onChange={e => setH('pacienteEstadoCivil')(e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="SOLTERO(A)">SOLTERO(A)</option>
                <option value="CASADO(A)">CASADO(A)</option>
                <option value="DIVORCIADO(A)">DIVORCIADO(A)</option>
                <option value="UNIÓN LIBRE">UNIÓN LIBRE</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Edad</label>
              <input className="field-input" readOnly value={historia.pacienteEdad || ''}
                placeholder="Se calcula automáticamente"
                style={{ background: '#f0f7ff', color: '#0072c8', fontWeight: 600 }} />
            </div>
            <Field label="Ocupación" value={historia.pacienteOcupacion || ''} onChange={setH('pacienteOcupacion')} placeholder="Profesión u oficio" />
            <div className="field-group">
              <label className="field-label">Sexo</label>
              <select className="field-input" value={historia.pacienteSexo || ''} onChange={e => setH('pacienteSexo')(e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="FEMENINO">FEMENINO</option>
                <option value="MASCULINO">MASCULINO</option>
              </select>
            </div>
            <Field label="Ciudad" value={historia.pacienteCiudad || ''} onChange={setH('pacienteCiudad')} placeholder="Ciudad de residencia" />
            <Field label="Barrio" value={historia.pacienteBarrio || ''} onChange={setH('pacienteBarrio')} placeholder="Barrio" />
            <Field label="Dirección" value={historia.pacienteDireccion || ''} onChange={setH('pacienteDireccion')} placeholder="Dirección de residencia" />
            <Field label="Teléfono" value={historia.pacienteTelefono || ''} onChange={setH('pacienteTelefono')} placeholder="Número de contacto" />
            <Field label="Estrato / Tipo Afiliación" value={historia.pacienteEstrato || ''} onChange={setH('pacienteEstrato')} placeholder="Cotizante / Beneficiario..." />
            <div className="field-group">
              <label className="field-label">Grupo Sanguíneo (GS-RH)</label>
              <select className="field-input" value={historia.pacienteGrupoSanguineo || ''} onChange={e => setH('pacienteGrupoSanguineo')(e.target.value)}>
                <option value="">Seleccionar...</option>
                {['O+','O-','A+','A-','B+','B-','AB+','AB-'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <Field label="Acudiente" value={historia.pacienteAcudiente || ''} onChange={setH('pacienteAcudiente')} placeholder="Nombre del acudiente" />
            <Field label="Teléfono Acudiente" value={historia.pacienteTelefonoAcudiente || ''} onChange={setH('pacienteTelefonoAcudiente')} placeholder="Teléfono" />
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Empresa / ARL" value={historia.pacienteEmpresa || ''} onChange={setH('pacienteEmpresa')} placeholder="Ej: ARL - AXA COLPATRIA..." />
            </div>
            <div className="field-group">
              <label className="field-label">Sede</label>
              <input className="field-input" readOnly value={historia.sedeNombre || ''}
                placeholder="Sede de atención"
                style={{ background: '#f0f7ff', color: '#0072c8', fontWeight: 600 }} />
            </div>
            <Field label="Motivo inicial de apertura" value={historia.motivoConsultaInicial || ''} onChange={setH('motivoConsultaInicial')} placeholder="Motivo de apertura" />
          </div>
        </div>
      )
      case 1: return (
        <div>
          <SectionHeader icon={<ClipboardList size={18} />} title="Motivo de Consulta y Enfermedad Actual" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field-group">
              <label className="field-label">Tipo de atencion</label>
              <select className="field-input" value={control.tipoAtencion || 'CONSULTA'} onChange={e => setC('tipoAtencion')(e.target.value)}>
                {TIPOS_ATENCION.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            {esTerapia(control.tipoAtencion) ? (
              <SectionTerapia
                tipoAtencion={control.tipoAtencion!}
                value={control.evolucionesTerapia}
                onChange={evolucionesTerapia => setControl(prev => prev ? ({ ...prev, evolucionesTerapia }) : prev)}
                controlId={control.id}
                profesionalNombre={control.medicoNombre || ''}
                profesionalRegistro={control.medicoRegistro || ''}
                diagnosticoPrincipal={[control.codigoDx, control.descripcionDx].filter(Boolean).join(' - ')}
                historia={historia}
              />
            ) : (
              <>
                <Field label="Motivo de Consulta" value={control.motivoConsulta || ''} onChange={setC('motivoConsulta')} type="textarea" rows={2} placeholder="Describe el motivo principal" required />
                <Field label="Enfermedad Actual" value={control.enfermedadActual || ''} onChange={setC('enfermedadActual')} type="textarea" rows={8} placeholder="Descripcion detallada, cronologia, tratamientos previos..." />
                {esProcedimiento(control.tipoAtencion) && (
                  <>
                    <Field label="Descripcion del procedimiento realizado" value={control.descripcionProcedimiento || ''} onChange={setC('descripcionProcedimiento')} type="textarea" rows={4} placeholder="Describe tecnica, sitio, hallazgos y tolerancia del procedimiento" required />
                    <Field label="Complicaciones" value={control.complicaciones || ''} onChange={setC('complicaciones')} type="textarea" rows={3} placeholder="Registra complicaciones o deja constancia de ausencia de complicaciones" required />
                  </>
                )}
              </>
            )}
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
                    <select className="field-input" value={a.tipo || ''} onChange={e => updateAntecedente(i, 'tipo', e.target.value)}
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
                  <Field label="Descripción" value={a.descripcion || ''} onChange={v => updateAntecedente(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Descripción detallada..." />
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
            <Field label="Presión Arterial" value={control.presionArterial || ''} onChange={v => {
              setC('presionArterial')(v)
              const partes = v.split('/')
              if (partes.length === 2) {
                const sis = parseFloat(partes[0]), dia = parseFloat(partes[1])
                if (!isNaN(sis) && !isNaN(dia)) setC('pam')(((sis + 2 * dia) / 3).toFixed(1))
              }
            }} placeholder="120/80" />
            <Field label="Pulso (lpm)" value={control.pulso || ''} onChange={setC('pulso')} placeholder="72 lpm" />
            <Field label="Frec. Respiratoria (rpm)" value={control.frecuenciaRespiratoria || ''} onChange={setC('frecuenciaRespiratoria')} placeholder="16 rpm" />
            <Field label="Temperatura (°C)" value={control.temperatura || ''} onChange={setC('temperatura')} placeholder="36.5" />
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
            <Field label="Saturación O₂ (%)" value={control.saturacion || ''} onChange={setC('saturacion')} placeholder="95-100%" />
            <Field label="Escala de Dolor (0-10)" value={control.escalaDolor || ''} onChange={v => {
              const num = parseInt(v)
              if (v === '' || (!isNaN(num) && num >= 0 && num <= 10)) setC('escalaDolor')(v)
            }} placeholder="0-10" />
            <div className="field-group">
              <label className="field-label">IMC (calculado)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.imc ? '#0072c8' : '#b0b9c8' }}>{control.imc ? `${control.imc} kg/m²` : '0'}</span>
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">PAM (calculada)</label>
              <div style={{ border: '1.5px solid #e0effe', borderRadius: 8, padding: '9px 12px', background: '#f0f7ff' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: control.pam ? '#0072c8' : '#b0b9c8' }}>{control.pam ? `${control.pam} mmHg` : '0'}</span>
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
          <SectionHeader icon={<FlaskConical size={18} />} title="Evaluación Paraclínicos y Diagnóstico" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Evaluación Paraclínicos" value={control.evaluacionParaclinicos || ''} onChange={setC('evaluacionParaclinicos')} type="textarea" rows={3} placeholder="Resultados de exámenes..." />
            <DiagnosticosMultiples
              diagnosticos={control.diagnosticos || []}
              onChange={setDiagnosticos}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Tipo de Diagnóstico" value={control.tipoDx || ''} onChange={setC('tipoDx')} placeholder="Confirmado, Impresión..." />
              <div className="field-group">
                <label className="field-label">Finalidad de Consulta (RIPS)</label>
                <select className="field-input" value={control.finalidadConsulta || ''} onChange={e => setC('finalidadConsulta')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="11">11 - Valoración integral</option>
                  <option value="15">15 - Diagnóstico</option>
                  <option value="16">16 - Tratamiento</option>
                  <option value="17">17 - Rehabilitación</option>
                </select>
              </div>
              <Field label="Diagnóstico Clínico" value={control.diagnosticoClinico || ''} onChange={setC('diagnosticoClinico')} placeholder="Ej: Tobillo izquierdo" />
              <div className="field-group">
                <label className="field-label">Causa Externa (RIPS)</label>
                <select className="field-input" value={control.causaExterna || ''} onChange={e => setC('causaExterna')(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  <option value="01">01 - Accidente de trabajo</option>
                  <option value="02">02 - Accidente de tránsito</option>
                  <option value="04">04 - Accidente en el hogar</option>
                  <option value="11">11 - Enfermedad general</option>
                  <option value="13">13 - Otra</option>
                </select>
              </div>
            </div>
            <Field label="Análisis y Plan" value={control.analisisPlan || ''} onChange={setC('analisisPlan')} type="textarea" rows={6} placeholder="Análisis clínico y plan de manejo..." />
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
                  <Field label="Código" value={s.codigo || ''} onChange={v => updateSolicitud(i, 'codigo', v)} placeholder="Ej: 890243" />
                  <Field label="Fecha y Hora" value={s.fechaHora || ''} onChange={v => updateSolicitud(i, 'fechaHora', v)} placeholder="DD/MM/AAAA HH:MM" />
                  <Field label="Cantidad" value={s.cantidad || ''} onChange={v => updateSolicitud(i, 'cantidad', v)} placeholder="1" />
                </div>
                <Field label="Descripción" value={s.descripcion || ''} onChange={v => updateSolicitud(i, 'descripcion', v)} placeholder="Servicio solicitado" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Observación" value={s.observacion || ''} onChange={v => updateSolicitud(i, 'observacion', v)} type="textarea" rows={2} placeholder="Observaciones adicionales..." />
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
            {(control.formulasMedicas ?? []).map((f, i) => (
              <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Medicamento #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeFormula(i)}><Trash2 size={13} /></button>
                </div>

                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Medicamento *</label>
                  <BuscadorMedicamento
                    value={f.descripcion || ''}
                    onChange={(descripcion, med) => {
                      updateFormula(i, 'descripcion', descripcion)
                      if (med?.registro_invima) updateFormula(i, 'codigo', med.registro_invima)
                    }}
                    verificarAlergia={verificarAlergia}
                  />
                </div>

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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Field label="Unidades" value={f.unidades || ''}
                    onChange={v => updateFormula(i, 'unidades', v)} placeholder="Ej: 1" />
                  <Field label="Frecuencia (horas)" value={f.frecuencia || ''}
                    onChange={v => updateFormula(i, 'frecuencia', v)} placeholder="Ej: 8" />
                  <Field label="Días" value={f.dias || ''}
                    onChange={v => updateFormula(i, 'dias', v)} placeholder="Ej: 10" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div className="field-group">
                    <label className="field-label">Dosis (calculada)</label>
                    <input className="field-input" readOnly value={f.dosis || ''}
                      placeholder="Se calcula automáticamente"
                      style={{
                        background: f.viaAdministracion === 'Tópica' ? '#fef9c3' : '#f0f7ff',
                        color: f.viaAdministracion === 'Tópica' ? '#92400e' : '#0072c8', fontWeight: 600
                      }} />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Cantidad (calculada)</label>
                    <input className="field-input" readOnly value={f.cantidad || ''}
                      placeholder="Se calcula automáticamente"
                      style={{
                        background: f.viaAdministracion === 'Tópica' ? '#fef9c3' : '#f0f7ff',
                        color: f.viaAdministracion === 'Tópica' ? '#92400e' : '#0072c8', fontWeight: 600
                      }} />
                  </div>
                </div>

                {f.viaAdministracion === 'Tópica' && (
                  <div style={{ fontSize: 11, color: '#92400e', background: '#fef9c3',
                    borderRadius: 6, padding: '4px 10px', marginBottom: 10, fontWeight: 600 }}>
                    Vía Tópica: dosis = N/A y cantidad = 1 (valores fijos)
                  </div>
                )}

                <Field label="Observación" value={f.observacion || ''}
                  onChange={v => updateFormula(i, 'observacion', v)}
                  placeholder="Instrucciones adicionales" />
              </div>
            ))}
            {(control.insumos ?? []).map((insumo, i) => (
              <div key={`insumo-${i}`} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Insumo #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeInsumo(i)}><Trash2 size={13} /></button>
                </div>
                <div className="field-group" style={{ marginBottom: 12 }}>
                  <label className="field-label">Insumo *</label>
                  <BuscadorInsumo value={insumo.nombre || ''} onChange={nombre => updateInsumo(i, 'nombre', nombre)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                  <Field label="Cantidad" value={insumo.cantidad || ''} onChange={v => updateInsumo(i, 'cantidad', v)} placeholder="Ej: 1" />
                  <Field label="Observación" value={insumo.observacion || ''} onChange={v => updateInsumo(i, 'observacion', v)} placeholder="Indicaciones de uso" />
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn-secondary" onClick={addFormula}>
                <Plus size={15} /> Agregar medicamento
              </button>
              <button className="btn-secondary" onClick={addInsumo}>
                <Plus size={15} /> Insumos
              </button>
            </div>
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
                  <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>Indicación #{i + 1}</span>
                  <button className="btn-danger" onClick={() => removeIndicacion(i)}><Trash2 size={13} /></button>
                </div>
                <Field label="Fecha" value={ind.fecha || ''} onChange={v => updateIndicacion(i, 'fecha', v)} placeholder="DD/MM/AAAA HH:MM" />
                <div style={{ marginTop: 10 }}>
                  <Field label="Descripción" value={ind.descripcion || ''} onChange={v => updateIndicacion(i, 'descripcion', v)} type="textarea" rows={3} placeholder="Texto de la indicación..." />
                </div>
              </div>
            ))}
            <button className="btn-secondary" onClick={addIndicacion} style={{ alignSelf: 'flex-start' }}><Plus size={15} /> Agregar indicación</button>
          </div>
        </div>
      )
      case 10: return (
        <div>
          <SectionHeader icon={<Stethoscope size={18} />} title="Juntas Médicas" />
          <p style={{ fontSize: 12, color: 'var(--c-muted)', marginBottom: 16 }}>
            Registra los médicos que participarán en el tratamiento del paciente (máximo 8).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(control.juntasMedicas ?? []).map((j, i) => {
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
                        onChange={e => { updateJunta(i, 'medicoId', e.target.value); updateJunta(i, 'especialidadId', '') }}>
                        <option value="">{cargandoMedicos ? 'Cargando...' : 'Seleccionar médico...'}</option>
                        {medicosDisponibles.map(m => (
                          <option key={m.id} value={m.id}>{m.nombreCompleto} — Reg. {m.registro}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Especialidad *</label>
                      <select className="field-input" value={j.especialidadId}
                        onChange={e => updateJunta(i, 'especialidadId', e.target.value)}
                        disabled={!medicoSel}>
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
            {(control.juntasMedicas?.length ?? 0) < 8 && (
              <button className="btn-secondary" onClick={addJunta} style={{ alignSelf: 'flex-start' }}>
                <Plus size={15} /> Agregar médico a la junta
              </button>
            )}
            {(control.juntasMedicas?.length ?? 0) === 0 && (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--c-muted)', background: 'white', borderRadius: 10, border: '1.5px dashed #e0effe' }}>
                <Stethoscope size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                <div style={{ fontSize: 13 }}>No hay médicos en junta</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Agrega médicos si el paciente requiere atención multidisciplinaria</div>
              </div>
            )}
          </div>
          <div style={{ marginTop: 24, padding: 20, background: 'linear-gradient(135deg, #fff7ed, #ffedd5)', borderRadius: 12, border: '1.5px solid #fed7aa' }}>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15, marginBottom: 12, color: '#ea580c' }}>Resumen — Historia en edición</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
              <div><strong>Paciente:</strong> {historia.pacienteNombre || '—'}</div>
              <div><strong>Documento:</strong> {historia.pacienteNumDoc || '—'}</div>
              <div><strong>Diagnóstico:</strong> {control.codigoDx} {control.descripcionDx}</div>
              <div><strong>Antecedentes:</strong> {historia.antecedentes?.length ?? 0}</div>
              <div><strong>Médicos en junta:</strong> {control.juntasMedicas?.length ?? 0}</div>
              <div><strong>Medicamentos:</strong> {control.formulasMedicas?.length ?? 0}</div>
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
            onChange={lista => setControl(prev => prev ? ({ ...prev, constancias: lista }) : prev)}
            paciente={{
              numeroHC: historia.pacienteNumDoc || '',
              nombre: historia.pacienteNombre || '',
              tipoDoc: historia.pacienteTipoDoc || '',
              numDoc: historia.pacienteNumDoc || '',
              fechaNacimiento: historia.pacienteFechaNacimiento || '',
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
              nombre: control.medicoNombre || '',
              registro: control.medicoRegistro || '',
              especialidad: control.medicoEspecialidad || '',
              tipoDoc: control.medicoTipoDoc || '',
              numDoc: control.medicoNumDoc || '',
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
      case 12: return (
        <SectionPlanCasero
          controlId={control.id}
          pacienteId={historia.pacienteId || historia.paciente?.id}
          profesionalNombre={control.medicoNombre || ''}
          asignados={control.planesCaserosAsignados || []}
          onChange={planesCaserosAsignados => setControl(prev => prev ? ({ ...prev, planesCaserosAsignados }) : prev)}
        />
      )
      case 13: return (
        <SectionAdjuntos
          historiaId={historia.id}
          controlId={control.id}
          subidoPor={control.medicoNombre || ''}
        />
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
            <div style={{ fontSize: 11, color: '#ea580c', fontWeight: 600 }}>N° {historia.numeroHC} — {historia.pacienteNombre}</div>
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
          <div className="section-card" style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            <AlertasClinicas historia={historia} tieneAlergias={tieneAlergias} />
            {renderSeccion()}
          </div>
          <div style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', paddingTop: 14 }}>
            <button className="btn-secondary" onClick={prevStep} disabled={step === 0} style={{ opacity: step === 0 ? 0.4 : 1 }}>
              <ChevronLeft size={16} /> Anterior
            </button>
            <div style={{ display: 'flex', gap: 10 }}>
              {step < SECCIONES.length - 1 ? (
                <button className="btn-primary" onClick={nextStep}>Siguiente <ChevronRight size={16} /></button>
              ) : (
                <>
                  <button className="btn-secondary" onClick={handleGuardarYCerrar} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle size={15} />{saving ? 'Cerrando...' : 'Guardar y Cerrar'}
                  </button>
                  <button className="btn-primary" onClick={handleGrabar} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Save size={15} />{saving ? 'Guardando...' : 'Grabar'}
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
