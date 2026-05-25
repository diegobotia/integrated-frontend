'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { historiaApi, controlApi } from '@/features/hce/lib/api'
import { HistoriaClinica, ControlConsulta } from '@/features/hce/types/historia'
import { tokenStorage } from '@/shared/services/httpClient'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Download, Trash2, User, Activity,
  Stethoscope, FlaskConical, Pill, FileText, ClipboardList
} from 'lucide-react'

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div style={{ display: 'flex', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--c-bg)', fontSize: 13 }}>
      <span style={{ fontWeight: 600, color: 'var(--c-muted)', minWidth: 200, flexShrink: 0, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', paddingTop: 1 }}>{label}</span>
      <span style={{ color: 'var(--c-text)' }}>{value}</span>
    </div>
  )
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="section-card" style={{ marginBottom: 16 }}>
      <div className="section-header">
        <div className="section-header-icon">{icon}</div>
        <div className="section-header-title">{title}</div>
      </div>
      {children}
    </div>
  )
}

export default function HistoriaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [historia, setHistoria] = useState<HistoriaClinica | null>(null)
  const [control, setControl] = useState<ControlConsulta | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      try {
        const [resHistoria, resControles] = await Promise.all([
          historiaApi.getById(id),
          controlApi.getByHistoria(id),
        ])
        setHistoria(resHistoria.data)
        const controles = resControles.data
        if (controles && controles.length > 0) setControl(controles[0])
      } catch {
        toast.error('No se encontró la historia')
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [id])

  // Descarga el PDF con el token de Supabase
  const handleDescargar = async () => {
    try {
      const token = tokenStorage.get()
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/historias/${id}/pdf`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      )
      if (!response.ok) throw new Error()
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `HC_${historia?.numeroHC || id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('PDF descargado')
    } catch {
      toast.error('Error al generar el PDF')
    }
  }

  const handleEliminar = async () => {
    if (!confirm('¿Eliminar esta historia clínica?')) return
    try {
      await historiaApi.delete(id)
      toast.success('Historia eliminada')
      router.push('/hce')
    } catch {
      toast.error('Error al eliminar')
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--c-muted)' }}>Cargando…</div>
  if (!historia) return <div style={{ padding: 40, textAlign: 'center' }}>Historia no encontrada</div>

  const p = historia.paciente
  const esCerrada = historia.estado === 'CERRADA'
  const nombrePaciente = p?.nombreCompleto || historia.pacienteNombre || '—'
  const docPaciente = p
    ? `${p.codTipoIdentificacion || ''} ${p.numIdentificacion}`.trim()
    : historia.pacienteNumDoc ? `${historia.pacienteTipoDoc || ''} ${historia.pacienteNumDoc}`.trim() : '—'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <Link href="/hce" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--c-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none', marginBottom: 4 }}>
              <ArrowLeft size={16} /> Volver
            </Link>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 16 }}>
              Historia Clínica — {nombrePaciente}
            </div>
            <div style={{ fontSize: 11, color: 'var(--c-muted)' }}>N° {historia.numeroHC}</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <span className="badge" style={{ background: esCerrada ? '#fee2e2' : '#fef9c3', color: esCerrada ? '#dc2626' : '#ca8a04', fontSize: 12, padding: '4px 12px' }}>
              {esCerrada ? 'Cerrada' : 'Grabada'}
            </span>
            <button className="btn-secondary" onClick={handleDescargar} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Download size={15} /> Descargar PDF
            </button>
            {!esCerrada && (
              <button className="btn-danger" onClick={handleEliminar} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Trash2 size={14} /> Eliminar
              </button>
            )}
          </div>
        </div>

        {/* Identificacion del paciente */}
        <Card title="Identificación del Paciente" icon={<User size={18} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Row label="Nombre" value={nombrePaciente} />
            <Row label="Documento" value={docPaciente} />
            <Row label="Fecha de Nacimiento" value={p?.fechaNacimiento || historia.pacienteFechaNacimiento} />
            <Row label="Estrato" value={p?.estrato?.toString() || historia.pacienteEstrato} />
            <Row label="Edad" value={historia.pacienteEdad} />
            <Row label="Sexo" value={historia.pacienteSexo} />
            <Row label="Estado Civil" value={historia.pacienteEstadoCivil} />
            <Row label="Ocupación" value={historia.pacienteOcupacion} />
            <Row label="Ciudad" value={historia.pacienteCiudad} />
            <Row label="Barrio" value={historia.pacienteBarrio} />
            <Row label="Dirección" value={historia.pacienteDireccion} />
            <Row label="Teléfono" value={historia.pacienteTelefono} />
            <Row label="Grupo Sanguíneo" value={historia.pacienteGrupoSanguineo} />
            <Row label="Acudiente" value={historia.pacienteAcudiente} />
            <Row label="Tel. Acudiente" value={historia.pacienteTelefonoAcudiente} />
            <Row label="Empresa / ARL" value={historia.pacienteEmpresa} />
            <Row label="Sede" value={historia.sedeNombre} />
          </div>
        </Card>

        {control ? (
          <>
            <Card title="Motivo de Consulta y Enfermedad Actual" icon={<ClipboardList size={18} />}>
              <Row label="Motivo de Consulta" value={control.motivoConsulta} />
              <Row label="Enfermedad Actual" value={control.enfermedadActual} />
            </Card>

            <Card title="Revisión por Sistemas" icon={<Activity size={18} />}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
                <Row label="Respiratorio" value={control.respiratorio} />
                <Row label="Piel y Anexos" value={control.pielAnexos} />
                <Row label="Órganos Sentidos" value={control.organosSentidos} />
                <Row label="Osteomuscular" value={control.osteomuscular} />
                <Row label="Cardiovascular" value={control.cardiovascular} />
                <Row label="Endocrino" value={control.endocrino} />
                <Row label="Gastrointestinal" value={control.gastrointestinal} />
                <Row label="Psicosocial" value={control.psicosocial} />
                <Row label="Genitourinario" value={control.genitourinario} />
                <Row label="Linfático" value={control.linfatico} />
                <Row label="Neurológico" value={control.neurologico} />
                <Row label="Otro" value={control.otroSistema} />
              </div>
            </Card>

            <Card title="Signos Vitales" icon={<Activity size={18} />}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0 24px' }}>
                <Row label="Presión Arterial" value={control.presionArterial} />
                <Row label="Pulso" value={control.pulso} />
                <Row label="F. Respiratoria" value={control.frecuenciaRespiratoria} />
                <Row label="Temperatura" value={control.temperatura} />
                <Row label="Peso" value={control.peso} />
                <Row label="Talla" value={control.talla} />
                <Row label="Saturación O2" value={control.saturacion} />
                <Row label="Escala de Dolor" value={control.escalaDolor} />
                <Row label="IMC" value={control.imc} />
                <Row label="PAM" value={control.pam} />
              </div>
            </Card>

            <Card title="Hallazgos Examen Físico" icon={<Stethoscope size={18} />}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
                <Row label="Cabeza" value={control.cabeza} />
                <Row label="Abdomen" value={control.abdomen} />
                <Row label="Ojos" value={control.ojos} />
                <Row label="Pelvis" value={control.pelvis} />
                <Row label="Oídos" value={control.oidos} />
                <Row label="Ext. Superiores" value={control.extremidadesSuperiores} />
                <Row label="Nariz" value={control.nariz} />
                <Row label="Espalda" value={control.espalda} />
                <Row label="Boca" value={control.boca} />
                <Row label="Piel" value={control.pielExamen} />
                <Row label="Garganta" value={control.garganta} />
                <Row label="Endocrino" value={control.endocrinoExamen} />
                <Row label="Cuello" value={control.cuello} />
                <Row label="Sistema Nervioso" value={control.sistemaNervioso} />
                <Row label="Tórax" value={control.torax} />
                <Row label="Genitourinario" value={control.genitourinarioExamen} />
              </div>
              <Row label="Ext. Inferiores" value={control.extremidadesInferiores} />
            </Card>

            <Card title="Evaluación y Diagnóstico" icon={<FlaskConical size={18} />}>
              <Row label="Evaluación Paraclínicos" value={control.evaluacionParaclinicos} />
              <Row label="Código CIE-10" value={control.codigoDx} />
              <Row label="Descripción Dx" value={control.descripcionDx} />
              <Row label="Tipo Dx" value={control.tipoDx} />
              <Row label="Diagnóstico Clínico" value={control.diagnosticoClinico} />
              <Row label="Finalidad Consulta" value={control.finalidadConsulta} />
              <Row label="Causa Externa" value={control.causaExterna} />
              <Row label="Análisis y Plan" value={control.analisisPlan} />
            </Card>

            {control.solicitudes?.length > 0 && (
              <Card title="Solicitudes" icon={<FileText size={18} />}>
                {control.solicitudes.map((s, i) => (
                  <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--c-primary)' }}>{s.codigo}</span>
                      <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>Cant: {s.cantidad}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{s.descripcion}</div>
                    {s.observacion && <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>{s.observacion}</div>}
                  </div>
                ))}
              </Card>
            )}

            {control.formulasMedicas?.length > 0 && (
              <Card title="Fórmulas Médicas" icon={<Pill size={18} />}>
                {control.formulasMedicas.map((f, i) => (
                  <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--c-primary)' }}>{f.codigo}</span>
                      <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>Cant: {f.cantidad}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{f.descripcion}</div>
                    {f.dosis && <div style={{ fontSize: 12, color: '#059669', fontWeight: 600, marginTop: 2 }}>Dosis: {f.dosis}</div>}
                    {f.observacion && <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>{f.observacion}</div>}
                  </div>
                ))}
              </Card>
            )}

            {control.indicaciones?.length > 0 && (
              <Card title="Indicaciones" icon={<FileText size={18} />}>
                {control.indicaciones.map((ind, i) => (
                  <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-muted)', marginBottom: 4 }}>Fecha: {ind.fecha}</div>
                    <div style={{ fontSize: 13 }}>{ind.descripcion}</div>
                  </div>
                ))}
              </Card>
            )}

            <Card title="Médico Tratante" icon={<User size={18} />}>
              <Row label="Nombre" value={control.medicoNombre} />
              <Row label="Registro" value={control.medicoRegistro} />
              <Row label="Especialidad" value={control.medicoEspecialidad} />
              <Row label="Documento" value={control.medicoNumDoc ? `${control.medicoTipoDoc || ''} ${control.medicoNumDoc}`.trim() : undefined} />
            </Card>
          </>
        ) : (
          <div className="section-card" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--c-muted)' }}>
            <FileText size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <div style={{ fontSize: 14 }}>Esta historia aún no tiene controles registrados</div>
          </div>
        )}

        {historia.antecedentes?.length > 0 && (
          <Card title="Antecedentes" icon={<FileText size={18} />}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--c-bg)' }}>
                  {['Fecha', 'Tipo', 'Descripción'].map(c => (
                    <th key={c} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-muted)' }}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {historia.antecedentes.map((a, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--c-bg)' }}>
                    <td style={{ padding: '10px 12px' }}>{a.fecha}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>{a.tipo}</td>
                    <td style={{ padding: '10px 12px' }}>{a.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </main>
    </div>
  )
}