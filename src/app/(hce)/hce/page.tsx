'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { historiaApi, admisionApi } from '@/features/hce/lib/api'
import { HistoriaClinica, Admision } from '@/features/hce/types/historia'
import { tokenStorage } from '@/shared/services/httpClient'
import toast from 'react-hot-toast'
import {
  PlusCircle, Search, FileText, Download, Trash2,
  Users, ClipboardList, Eye,
  Pencil, Bell, Calendar, ChevronRight
} from 'lucide-react'

export default function HomePage() {
  const [historias, setHistorias] = useState<HistoriaClinica[]>([])
  const [admisiones, setAdmisiones] = useState<Admision[]>([])
  const [buscar, setBuscar] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingAdmisiones, setLoadingAdmisiones] = useState(true)
  const router = useRouter()

  const cargar = async (q?: string) => {
    try {
      setLoading(true)
      const res = await historiaApi.getAll(q)
      setHistorias(res.data)
    } catch {
      toast.error('No se pudo conectar con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  const cargarAdmisiones = async () => {
    try {
      setLoadingAdmisiones(true)
      const res = await admisionApi.getPendientes()
      setAdmisiones(res.data)
    } catch {
      setAdmisiones([])
    } finally {
      setLoadingAdmisiones(false)
    }
  }

  useEffect(() => { cargar(); cargarAdmisiones() }, [])

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault()
    cargar(buscar)
  }

  const handleEliminar = async (id: string, nombre: string) => {
    if (!confirm(`Eliminar la historia de ${nombre}?`)) return
    try {
      await historiaApi.delete(id)
      toast.success('Historia eliminada')
      cargar()
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Error al eliminar')
    }
  }

  // Descarga el PDF con el token de Supabase en el header Authorization
  const handleDescargar = async (id: string, numeroHC?: string) => {
    try {
      const token = tokenStorage.get()
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'}/api/historias/${id}/pdf`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      )
      if (!response.ok) throw new Error()
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `HC_${numeroHC || id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Error al generar el PDF')
    }
  }

  const abrirDesdeAdmision = (a: Admision) => {
    router.push(`/hce/nueva?admisionId=${a.id}&pacienteId=${a.id_paciente}`)
  }

  // Lee el nombre desde el objeto paciente del DTO (camelCase),
  // con fallback a los campos planos para historias antiguas o modo manual
  const getNombrePaciente = (h: HistoriaClinica) => {
    return h.paciente?.nombreCompleto || h.pacienteNombre || '—'
  }

  // Lee el documento desde el objeto paciente del DTO (camelCase),
  // con fallback a los campos planos
  const getDocumentoPaciente = (h: HistoriaClinica) => {
    if (h.paciente?.numIdentificacion) {
      return `${h.paciente.codTipoIdentificacion || ''} ${h.paciente.numIdentificacion}`.trim()
    }
    return h.pacienteNumDoc ? `${h.pacienteTipoDoc || ''} ${h.pacienteNumDoc}`.trim() : '—'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
      <main style={{ maxWidth: 1300, margin: '0 auto', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 18, color: 'var(--c-text)' }}>Historias Clínicas</div>
            <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>Centro Integral de Rehabilitación</div>
          </div>
          <Link href="/hce/nueva"><button className="btn-primary"><PlusCircle size={16} /> Nueva Historia</button></Link>
        </div>

        {/* Tarjetas de estadisticas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { icon: <ClipboardList size={20} />, label: 'Total Historias', value: historias.length, color: '#0072c8' },
            { icon: <Users size={20} />, label: 'Pacientes', value: new Set(historias.map(h => h.pacienteId)).size, color: '#7c3aed' },
            { icon: <Bell size={20} />, label: 'Admisiones pendientes', value: admisiones.length, color: '#059669' },
          ].map((s, i) => (
            <div key={i} className="section-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-syne)', color: 'var(--c-text)' }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--c-muted)', fontWeight: 500 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* Tabla de historias clinicas */}
          <div className="section-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div className="section-header-title" style={{ fontFamily: 'var(--font-syne)' }}>Historias Clinicas</div>
              <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative' }}>
                  <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-muted)' }} />
                  <input className="field-input" style={{ paddingLeft: 32, width: 240 }} placeholder="Buscar por nombre o N HC..." value={buscar} onChange={e => setBuscar(e.target.value)} />
                </div>
                <button type="submit" className="btn-primary" style={{ padding: '9px 16px' }}>Buscar</button>
                {buscar && <button type="button" className="btn-secondary" style={{ padding: '9px 16px' }} onClick={() => { setBuscar(''); cargar() }}>Limpiar</button>}
              </form>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--c-muted)', fontSize: 14 }}>Cargando historias...</div>
            ) : historias.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <FileText size={48} style={{ color: '#cbd5e1', margin: '0 auto 12px' }} />
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-muted)' }}>No hay historias clinicas</div>
                <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Crea una desde el boton Nueva Historia o desde una admision</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--c-bg)' }}>
                      {['N HC', 'Paciente', 'Documento', 'Fecha Apertura', 'Estado', 'Acciones'].map(col => (
                        <th key={col} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-muted)' }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {historias.map(h => {
                      const esCerrada = h.estado === 'CERRADA'
                      return (
                        <tr key={h.id} style={{ borderBottom: '1px solid var(--c-bg)', transition: 'background 0.1s' }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                          <td style={{ padding: '12px', fontWeight: 700, color: 'var(--c-primary)', fontFamily: 'monospace', fontSize: 12 }}>{h.numeroHC}</td>
                          <td style={{ padding: '12px', fontWeight: 600 }}>{getNombrePaciente(h)}</td>
                          <td style={{ padding: '12px', color: 'var(--c-muted)' }}>{getDocumentoPaciente(h)}</td>
                          <td style={{ padding: '12px', color: 'var(--c-muted)', fontSize: 12 }}>{h.fechaApertura ? new Date(h.fechaApertura).toLocaleString('es-CO') : '—'}</td>
                          <td style={{ padding: '12px' }}>
                            {esCerrada
                              ? <span className="badge" style={{ background: '#fee2e2', color: '#dc2626' }}>Cerrada</span>
                              : <span className="badge" style={{ background: '#fef9c3', color: '#ca8a04' }}>Grabada</span>}
                          </td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <Link href={`/hce/historias/${h.id}`}>
                                <button title="Ver" style={{ background: '#f0f7ff', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#0072c8' }}><Eye size={14} /></button>
                              </Link>
                              {esCerrada ? (
                                <button disabled title="Historia cerrada" style={{ background: '#f1f5f9', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'not-allowed', color: '#cbd5e1' }}><Pencil size={14} /></button>
                              ) : (
                                <Link href={`/hce/historias/${h.id}/editar`}>
                                  <button title="Editar" style={{ background: '#fff7ed', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#ea580c' }}><Pencil size={14} /></button>
                                </Link>
                              )}
                              {esCerrada && (
                                <Link href={`/hce/historias/${h.id}/editar`}>
                                  <button title="Notas aclaratorias" style={{ background: '#eef2ff', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#4f46e5' }}><FileText size={14} /></button>
                                </Link>
                              )}
                              <button
                                title="Descargar PDF"
                                onClick={() => handleDescargar(h.id!, h.numeroHC)}
                                style={{ background: '#f0fdf4', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#16a34a' }}
                              >
                                <Download size={14} />
                              </button>
                              <button
                                title={esCerrada ? 'No se puede eliminar una historia cerrada' : 'Eliminar'}
                                onClick={() => !esCerrada && handleEliminar(h.id!, getNombrePaciente(h))}
                                style={{ background: esCerrada ? '#f1f5f9' : '#fff1f2', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: esCerrada ? 'not-allowed' : 'pointer', color: esCerrada ? '#cbd5e1' : '#dc2626' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Panel lateral de admisiones pendientes */}
          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #059669, #10b981)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="white" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'white' }}>Admisiones Pendientes</span>
              {admisiones.length > 0 && (
                <span style={{ marginLeft: 'auto', background: 'white', color: '#059669', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999 }}>{admisiones.length}</span>
              )}
            </div>
            <div style={{ maxHeight: 480, overflowY: 'auto' }}>
              {loadingAdmisiones ? (
                <div style={{ padding: '32px 18px', textAlign: 'center', color: 'var(--c-muted)', fontSize: 13 }}>Cargando admisiones...</div>
              ) : admisiones.length === 0 ? (
                <div style={{ padding: '32px 18px', textAlign: 'center' }}>
                  <Calendar size={32} style={{ color: '#cbd5e1', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 13, color: 'var(--c-muted)' }}>No hay admisiones pendientes</div>
                </div>
              ) : admisiones.map((a, i) => (
                <button key={a.id} onClick={() => abrirDesdeAdmision(a)}
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '14px 18px', borderBottom: i < admisiones.length - 1 ? '1px solid var(--c-bg)' : 'none', display: 'flex', alignItems: 'center', gap: 12, transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f0fdf4')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#dcfce7', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#059669' }}>
                    {a.paciente ? a.paciente.nombres.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.paciente ? `${a.paciente.nombres} ${a.paciente.apellidos}` : `Admision ${a.id.slice(0, 8)}`}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--c-muted)', marginTop: 2 }}>
                      {a.paciente?.num_identificacion} · {a.fecha_admision || '—'}
                    </div>
                  </div>
                  <ChevronRight size={14} style={{ color: 'var(--c-muted)', flexShrink: 0 }} />
                </button>
              ))}
            </div>
            <div style={{ padding: '10px 18px', background: '#f8fafc', borderTop: '1px solid var(--c-border)', fontSize: 11, color: 'var(--c-muted)', textAlign: 'center' }}>
              Haz clic en una admision para abrir la historia clinica
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
