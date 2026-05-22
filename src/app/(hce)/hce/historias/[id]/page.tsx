'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { historiaApi } from '@/features/hce/lib/api'
import { HistoriaClinica } from '@/features/hce/types/historia'
import { generarPDF } from '@/features/hce/lib/pdfGenerator'
import toast from 'react-hot-toast'
import { ArrowLeft, Download, Trash2, User, Activity, Stethoscope, FlaskConical, Pill, FileText } from 'lucide-react'

function Row({ label, value }: { label: string; value?: string }) {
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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    historiaApi.getById(id).then(r => setHistoria(r.data)).catch(() => toast.error('No se encontró la historia')).finally(() => setLoading(false))
  }, [id])

  const handleEliminar = async () => {
    if (!confirm('¿Eliminar esta historia clínica?')) return
    await historiaApi.delete(id)
    toast.success('Historia eliminada')
    router.push('/')
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--c-muted)' }}>Cargando…</div>
  if (!historia) return <div style={{ padding: 40, textAlign: 'center' }}>Historia no encontrada</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <Link href="/hce" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--c-muted)', fontSize: 13, fontWeight: 500, textDecoration: 'none', marginBottom: 4 }}>
              <ArrowLeft size={16} /> Volver
            </Link>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 16 }}>
              Historia Clínica — {historia.pacienteNombre}
            </div>
            <div style={{ fontSize: 11, color: 'var(--c-muted)' }}>N° {historia.numeroHC}</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-secondary" onClick={() => generarPDF(historia).then(() => toast.success('PDF generado'))}>
              <Download size={15} /> Descargar PDF
            </button>
            <button className="btn-danger" onClick={handleEliminar}>
              <Trash2 size={14} /> Eliminar
            </button>
          </div>
        </div>

        <Card title="Identificación del Paciente" icon={<User size={18} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Row label="Nombre" value={historia.pacienteNombre} />
            <Row label="Documento" value={historia.pacienteNumDoc ? `${historia.pacienteTipoDoc || ''} ${historia.pacienteNumDoc}`.trim() : undefined} />
            <Row label="Fecha de Nacimiento" value={historia.fechaNacimiento} />
            <Row label="Edad" value={historia.edad} />
            <Row label="Sexo" value={historia.sexo} />
            <Row label="Estado Civil" value={historia.estadoCivil} />
            <Row label="Ocupación" value={historia.ocupacion} />
            <Row label="Ciudad" value={historia.ciudad} />
            <Row label="Dirección" value={historia.direccion} />
            <Row label="Teléfono" value={historia.telefono} />
            <Row label="Empresa / ARL" value={historia.empresa} />
            <Row label="Sede" value={historia.sede} />
          </div>
        </Card>

        <Card title="Motivo de Consulta y Enfermedad Actual" icon={<ClipboardListIcon />}>
          <Row label="Motivo de Consulta" value={historia.motivoConsulta} />
          <Row label="Enfermedad Actual" value={historia.enfermedadActual} />
        </Card>

        <Card title="Revisión por Sistemas" icon={<Activity size={18} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Row label="Respiratorio" value={historia.respiratorio} />
            <Row label="Piel y Anexos" value={historia.pielAnexos} />
            <Row label="Órganos Sentidos" value={historia.organosSentidos} />
            <Row label="Osteomuscular" value={historia.osteomuscular} />
            <Row label="Cardiovascular" value={historia.cardiovascular} />
            <Row label="Endocrino" value={historia.endocrino} />
            <Row label="Gastrointestinal" value={historia.gastrointestinal} />
            <Row label="Psicosocial" value={historia.psicosocial} />
            <Row label="Genitourinario" value={historia.genitourinario} />
            <Row label="Linfático" value={historia.linfatico} />
            <Row label="Neurológico" value={historia.neurologico} />
            <Row label="Otro" value={historia.otroSistema} />
          </div>
        </Card>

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

        <Card title="Signos Vitales" icon={<Activity size={18} />}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0 24px' }}>
            <Row label="Presión Arterial" value={historia.presionArterial} />
            <Row label="Pulso" value={historia.pulso} />
            <Row label="F. Respiratoria" value={historia.frecuenciaRespiratoria} />
            <Row label="Temperatura" value={historia.temperatura} />
            <Row label="Peso" value={historia.peso} />
            <Row label="Talla" value={historia.talla} />
          </div>
        </Card>

        <Card title="Examen Físico" icon={<Stethoscope size={18} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Row label="Cabeza" value={historia.cabeza} />
            <Row label="Abdomen" value={historia.abdomen} />
            <Row label="Ojos" value={historia.ojos} />
            <Row label="Pelvis" value={historia.pelvis} />
            <Row label="Oídos" value={historia.oidos} />
            <Row label="Extremidades Sup." value={historia.extremidadesSuperiores} />
            <Row label="Nariz" value={historia.nariz} />
            <Row label="Espalda" value={historia.espalda} />
            <Row label="Boca" value={historia.boca} />
            <Row label="Piel" value={historia.pielExamen} />
            <Row label="Sistema Nervioso" value={historia.sistemaNervioso} />
          </div>
          <Row label="Extremidades Inferiores" value={historia.extremidadesInferiores} />
        </Card>

        <Card title="Diagnóstico" icon={<FlaskConical size={18} />}>
          <Row label="Evaluación Paraclínicos" value={historia.evaluacionParaclinicos} />
          <Row label="Diagnóstico Principal" value={`${historia.codigoDx} - ${historia.descripcionDx}`} />
          <Row label="Tipo DX" value={historia.tipoDx} />
          <Row label="Causa Externa" value={historia.causaExterna} />
          <Row label="Diagnóstico Clínico" value={historia.diagnosticoClinico} />
          <Row label="Análisis y Plan" value={historia.analisisPlan} />
        </Card>

        {historia.solicitudes && historia.solicitudes.length > 0 && (
          <Card title="Solicitudes" icon={<FileText size={18} />}>
            {historia.solicitudes.map((s, i) => (
              <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--c-primary)' }}>{s.codigo}</span>
                  <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>{s.fechaHora} — Cant: {s.cantidad}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.descripcion}</div>
                {s.observacion && <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>{s.observacion}</div>}
              </div>
            ))}
          </Card>
        )}

        {historia.formulasMedicas && historia.formulasMedicas.length > 0 && (
          <Card title="Fórmulas Médicas" icon={<Pill size={18} />}>
            {historia.formulasMedicas.map((f, i) => (
              <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--c-primary)' }}>{f.codigo}</span>
                  <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>{f.fechaHora} — Cant: {f.cantidad}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{f.descripcion}</div>
                {f.dosis && <div style={{ fontSize: 12, color: '#059669', fontWeight: 600, marginTop: 2 }}>Dosis: {f.dosis}</div>}
                {f.observacion && <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>{f.observacion}</div>}
              </div>
            ))}
          </Card>
        )}

        {historia.indicaciones && historia.indicaciones.length > 0 && (
          <Card title="Indicaciones" icon={<FileText size={18} />}>
            {historia.indicaciones.map((ind, i) => (
              <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--c-bg)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-muted)', marginBottom: 4 }}>Fecha: {ind.fecha}</div>
                <div style={{ fontSize: 13 }}>{ind.descripcion}</div>
              </div>
            ))}
          </Card>
        )}

        <Card title="Médico Tratante" icon={<User size={18} />}>
          <Row label="Nombre" value={historia.medicoNombre} />
          <Row label="Registro" value={historia.medicoRegistro} />
          <Row label="Especialidad" value={historia.medicoEspecialidad} />
        </Card>
      </main>
    </div>
  )
}

function ClipboardListIcon() { return <FileText size={18} /> }
