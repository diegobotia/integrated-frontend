'use client'
import { useState, useEffect } from 'react'
import { tokenStorage } from '@/shared/services/httpClient'
import { Plus, Pencil, UserCheck, UserX, Save, X, UserPlus } from 'lucide-react'
import { Field } from '@/features/hce/components/Field'
import toast from 'react-hot-toast'
import axios from 'axios'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${tokenStorage.get()}` }
})

interface Medico {
  id: string
  nombre: string
  apellido: string
  tipoDoc: string
  numDoc: string
  especialidad: string
  activo: boolean
  createdAt: string
}

interface PerfilSinVincular {
  id: string
  email: string
  roleId: string
  rol: string
}

// Formulario vacio para crear o editar un medico
const medicoVacio = {
  nombre: '', apellido: '', tipoDoc: 'CC',
  numDoc: '', registro: '', especialidad: '',
}

export default function AdminPage() {
  const [medicos, setMedicos]         = useState<Medico[]>([])
  const [loading, setLoading]         = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId]   = useState<string | null>(null)
  const [form, setForm]               = useState(medicoVacio)
  const [saving, setSaving]           = useState(false)
  const [perfiles, setPerfiles]       = useState<PerfilSinVincular[]>([])
  const [perfilId, setPerfilId]       = useState('')
  const [medicoId, setMedicoId]       = useState('')

  // Carga todos los medicos registrados
  const cargar = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${API}/api/admin/medicos`, authHeaders())
      setMedicos(res.data)
      try {
        const perfilesRes = await axios.get(`${API}/api/admin/medicos/perfiles-sin-vincular`, authHeaders())
        setPerfiles(perfilesRes.data)
      } catch {
        setPerfiles([])
      }
    } catch {
      toast.error('Error al cargar medicos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [])

  // Abre el formulario para crear un nuevo medico
  const abrirCrear = () => {
    setForm(medicoVacio)
    setEditandoId(null)
    setMostrarForm(true)
  }

  // Abre el formulario con los datos del medico a editar
  const abrirEditar = (m: Medico) => {
    setForm({
      nombre:      m.nombre,
      apellido:    m.apellido,
      tipoDoc:     m.tipoDoc,
      numDoc:      m.numDoc,
      registro:    '', // No se muestra el hash — dejar en blanco para no cambiar
      especialidad: m.especialidad,
    })
    setEditandoId(m.id)
    setMostrarForm(true)
  }

  // Guarda el medico — crea o actualiza segun si hay editandoId
  const handleGuardar = async () => {
    if (!form.nombre || !form.apellido || !form.numDoc) {
      toast.error('Nombre, apellido y documento son obligatorios')
      return
    }
    // El registro es obligatorio solo al crear
    if (!editandoId && !form.registro) {
      toast.error('El numero de registro es obligatorio al crear un medico')
      return
    }
    setSaving(true)
    try {
      if (editandoId) {
        await axios.put(`${API}/api/admin/medicos/${editandoId}`, form, authHeaders())
        toast.success('Medico actualizado correctamente')
      } else {
        await axios.post(`${API}/api/admin/medicos`, form, authHeaders())
        toast.success('Medico creado correctamente')
      }
      setMostrarForm(false)
      cargar()
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  // Desactiva o reactiva un medico sin eliminarlo
  const toggleActivo = async (m: Medico) => {
    const accion = m.activo ? 'desactivar' : 'activar'
    const confirmMsg = m.activo
      ? `Desactivar a ${m.nombre} ${m.apellido}? No podra iniciar sesion.`
      : `Activar a ${m.nombre} ${m.apellido}?`
    if (!confirm(confirmMsg)) return
    try {
      await axios.patch(`${API}/api/admin/medicos/${m.id}/${accion}`, {}, authHeaders())
      toast.success(`Medico ${m.activo ? 'desactivado' : 'activado'} correctamente`)
      cargar()
    } catch {
      toast.error('Error al cambiar estado del medico')
    }
  }

  const vincularUsuario = async () => {
    if (!perfilId || !medicoId) {
      toast.error('Selecciona usuario y medico')
      return
    }
    try {
      await axios.patch(`${API}/api/admin/medicos/${medicoId}/vincular-usuario`, { profileId: perfilId }, authHeaders())
      toast.success('Usuario vinculado correctamente')
      setPerfilId('')
      setMedicoId('')
      cargar()
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Error al vincular usuario')
    }
  }

  const setF = (field: string) => (value: string) =>
    setForm(prev => ({ ...prev, [field]: value }))

  return (
      <div style={{ minHeight: '100vh', background: 'var(--c-bg)' }}>
        <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 18, color: 'var(--c-text)' }}>Gestión de Médicos</div>
              <div style={{ fontSize: 12, color: 'var(--c-muted)', marginTop: 2 }}>Panel de Administración</div>
            </div>
            <button onClick={abrirCrear} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
              <Plus size={16} /> Nuevo Medico
            </button>
          </div>

          {/* Formulario de creacion o edicion */}
          {mostrarForm && (
            <div style={{ background: 'white', border: '1.5px solid #fed7aa', borderRadius: 12, padding: 24, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 16, color: '#ea580c' }}>
                  {editandoId ? 'Editar Medico' : 'Nuevo Medico'}
                </div>
                <button onClick={() => setMostrarForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-muted)' }}><X size={18} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <Field label="Nombre" value={form.nombre} onChange={setF('nombre')} placeholder="Nombre del medico" required />
                <Field label="Apellido" value={form.apellido} onChange={setF('apellido')} placeholder="Apellido" required />
                <div className="field-group">
                  <label className="field-label">Tipo de Documento</label>
                  <select className="field-input" value={form.tipoDoc} onChange={e => setF('tipoDoc')(e.target.value)}>
                    <option value="CC">CC</option>
                    <option value="CE">CE</option>
                    <option value="PA">PA</option>
                    <option value="TI">TI</option>
                  </select>
                </div>
                <Field label="Numero de Documento" value={form.numDoc} onChange={setF('numDoc')} placeholder="Numero de documento" required />
                <Field label="Numero de Registro" value={form.registro} onChange={setF('registro')}
                  placeholder={editandoId ? 'Dejar en blanco para no cambiar' : 'Numero de registro medico'} />
                <Field label="Especialidad" value={form.especialidad} onChange={setF('especialidad')} placeholder="Ej: Fisiatria" />
              </div>
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button onClick={() => setMostrarForm(false)} className="btn-secondary">Cancelar</button>
                <button onClick={handleGuardar} disabled={saving}
                  style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)', color: 'white', border: 'none', borderRadius: 9, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Save size={15} />{saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </div>
          )}

          {perfiles.length > 0 && (
            <div style={{ background: 'white', border: '1.5px solid #e0effe', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15, color: 'var(--c-primary)' }}>Vincular usuario a medico</div>
                  <div style={{ fontSize: 12, color: 'var(--c-muted)' }}>{perfiles.length} perfil(es) con rol sin medico asociado</div>
                </div>
                <UserPlus size={18} color="#0072c8" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr auto', gap: 12, alignItems: 'end' }}>
                <div className="field-group">
                  <label className="field-label">Usuario</label>
                  <select className="field-input" value={perfilId} onChange={e => setPerfilId(e.target.value)}>
                    <option value="">Seleccionar usuario...</option>
                    {perfiles.map(p => <option key={p.id} value={p.id}>{p.email} {p.rol ? `- ${p.rol}` : ''}</option>)}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Medico</label>
                  <select className="field-input" value={medicoId} onChange={e => setMedicoId(e.target.value)}>
                    <option value="">Seleccionar medico...</option>
                    {medicos.map(m => <option key={m.id} value={m.id}>{m.nombre} {m.apellido} - {m.numDoc}</option>)}
                  </select>
                </div>
                <button onClick={vincularUsuario} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UserPlus size={15} /> Vincular
                </button>
              </div>
            </div>
          )}

          {/* Tabla de medicos registrados */}
          <div className="section-card">
            <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 16, marginBottom: 20 }}>
              Medicos Registrados ({medicos.length})
            </div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--c-muted)' }}>Cargando medicos...</div>
            ) : medicos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--c-muted)' }}>
                No hay medicos registrados. Crea el primero.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--c-bg)' }}>
                    {['Nombre', 'Documento', 'Especialidad', 'Estado', 'Registrado', 'Acciones'].map(col => (
                      <th key={col} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--c-muted)' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {medicos.map(m => (
                    <tr key={m.id} style={{ borderBottom: '1px solid var(--c-bg)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{m.nombre} {m.apellido}</td>
                      <td style={{ padding: '12px', color: 'var(--c-muted)' }}>{m.tipoDoc} {m.numDoc}</td>
                      <td style={{ padding: '12px', color: 'var(--c-muted)' }}>{m.especialidad || '—'}</td>
                      <td style={{ padding: '12px' }}>
                        {m.activo
                          ? <span className="badge" style={{ background: '#dcfce7', color: '#16a34a' }}>Activo</span>
                          : <span className="badge" style={{ background: '#fee2e2', color: '#dc2626' }}>Inactivo</span>}
                      </td>
                      <td style={{ padding: '12px', color: 'var(--c-muted)', fontSize: 12 }}>
                        {m.createdAt ? new Date(m.createdAt).toLocaleDateString('es-CO') : '—'}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {/* Editar datos del medico */}
                          <button onClick={() => abrirEditar(m)} title="Editar"
                            style={{ background: '#fff7ed', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#ea580c' }}>
                            <Pencil size={14} />
                          </button>
                          {/* Activar o desactivar acceso */}
                          <button onClick={() => toggleActivo(m)} title={m.activo ? 'Desactivar' : 'Activar'}
                            style={{ background: m.activo ? '#fff1f2' : '#f0fdf4', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: m.activo ? '#dc2626' : '#16a34a' }}>
                            {m.activo ? <UserX size={14} /> : <UserCheck size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
  )
}
