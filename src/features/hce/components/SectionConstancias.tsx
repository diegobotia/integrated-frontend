'use client'
import { useState } from 'react'
import { Plus, Trash2, Printer, Save } from 'lucide-react'
import { Field } from '@/features/hce/components/Field'
import axios from 'axios'
import { tokenStorage } from '@/shared/services/httpClient'
import toast from 'react-hot-toast'

export interface ConstanciaItem {
  id?: string
  controlId: string
  tipo: string
  fecha: string
  hora: string
  dias: string
  prorroga: boolean
  detalle: string
}

interface DatosPaciente {
  numeroHC: string
  nombre: string
  tipoDoc: string
  numDoc: string
  fechaNacimiento?: string
  edad?: string
  sexo?: string
  ciudad?: string
  barrio?: string
  direccion?: string
  telefono?: string
  ocupacion?: string
  estadoCivil?: string
  estrato?: string
  empresa?: string
  regimen?: string
}

interface DatosMedico {
  nombre: string
  registro: string
  especialidad: string
  tipoDoc: string
  numDoc: string
}

interface DatosControl {
  codigoDx: string
  descripcionDx: string
  causaExterna: string
  fechaConsulta?: string
  admisionId?: string
}

interface Props {
  controlId: string
  constancias: ConstanciaItem[]
  onChange: (constancias: ConstanciaItem[]) => void
  paciente: DatosPaciente
  medico: DatosMedico
  control: DatosControl
}

const API_URL = typeof window !== 'undefined'
  ? (process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080')
  : 'http://localhost:8080'

const TIPOS = ['INCAPACIDADES', 'CONSTANCIAS', 'PLAN DE MANEJO DE REHABILITACIÓN']

const CAUSAS_EXTERNAS: Record<string, string> = {
  '01': 'ACCIDENTE DE TRABAJO',
  '02': 'ACCIDENTE DE TRANSITO',
  '03': 'ACCIDENTE EN RECREACION O DEPORTE',
  '04': 'ACCIDENTE EN EL HOGAR',
  '05': 'LESION POR AGRESION',
  '06': 'LESION AUTO INFLIGIDA',
  '11': 'ENFERMEDAD GENERAL',
  '12': 'ENFERMEDAD LABORAL',
  '13': 'OTRA',
}

const NUMEROS: Record<number, string> = {
  1:'UNO',2:'DOS',3:'TRES',4:'CUATRO',5:'CINCO',6:'SEIS',7:'SIETE',8:'OCHO',
  9:'NUEVE',10:'DIEZ',11:'ONCE',12:'DOCE',13:'TRECE',14:'CATORCE',15:'QUINCE',
  16:'DIECISÉIS',17:'DIECISIETE',18:'DIECIOCHO',19:'DIECINUEVE',20:'VEINTE',
  21:'VEINTIÚN',22:'VEINTIDÓS',23:'VEINTITRÉS',24:'VEINTICUATRO',25:'VEINTICINCO',
  26:'VEINTISÉIS',27:'VEINTISIETE',28:'VEINTIOCHO',29:'VEINTINUEVE',30:'TREINTA',
}

function numALetras(n: number): string {
  return NUMEROS[n] || n.toString()
}

function generarTextoPDF(constancia: ConstanciaItem, control: DatosControl): string {
  const dias = parseInt(constancia.dias) || 0
  const tipo = constancia.tipo
  if (tipo === 'INCAPACIDADES') {
    const pr = constancia.prorroga ? ' (PRÓRROGA)' : ''
    return `Se expide la presente incapacidad${pr} por ${numALetras(dias)} (${dias}) día(s), debido a que el paciente presenta la siguiente patología:\n${constancia.detalle || `DX ${control.descripcionDx?.toUpperCase() || ''}`}`
  }
  if (tipo === 'PLAN DE MANEJO DE REHABILITACIÓN') {
    return `Se expide el presente plan de manejo de rehabilitación:\n${constancia.detalle || ''}`
  }
  return `Se expide la presente constancia:\n${constancia.detalle || ''}`
}

function fmtFecha(d: Date): string {
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function dxPrincipal(control: DatosControl): string {
  return [control.codigoDx, control.descripcionDx].filter(Boolean).join(' - ')
}

function causaExternaTexto(value: string): string {
  return CAUSAS_EXTERNAS[value] || value || 'ENFERMEDAD GENERAL'
}

function imprimirConstancia(
  constancia: ConstanciaItem,
  paciente: DatosPaciente,
  medico: DatosMedico,
  control: DatosControl
) {
  const texto = generarTextoPDF(constancia, control)
  const fechaObj = constancia.fecha ? new Date(constancia.fecha + 'T00:00:00') : new Date()

  const fechaFin = constancia.tipo === 'INCAPACIDADES' && constancia.dias
    ? (() => {
        const d = new Date(fechaObj)
        d.setDate(d.getDate() + parseInt(constancia.dias))
        return fmtFecha(d)
      })()
    : ''

  const titulo = constancia.tipo === 'INCAPACIDADES' ? 'INCAPACIDAD MEDICA' : constancia.tipo
  const fechaFirma = fechaObj.toLocaleDateString('es-CO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  // Logo URL desde la misma base que el API
  const apiBase = process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'
  const logoUrl = apiBase + '/logo-centir.png'

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>${titulo}</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family: Arial, sans-serif; font-size:10px; color:#000; padding:20px 28px; }

.header { display:flex; align-items:center; gap:16px; margin-bottom:10px; }
.header-logo img { height:54px; width:auto; display:block; }
.header-logo .logo-txt { font-size:24px; font-weight:900; color:#0077cc; font-style:italic; letter-spacing:-1px; display:none; }
.header-info { flex:1; text-align:center; }
.empresa { font-size:12.5px; font-weight:900; text-transform:uppercase; line-height:1.5; }
.sub { font-size:9.5px; line-height:1.7; margin-top:2px; }

.titulo { font-size:14px; font-weight:900; text-align:center;
  text-transform:uppercase; letter-spacing:0.8px; margin:10px 0 7px; }

table { width:100%; border-collapse:collapse; }
td { border:1px solid #000; padding:2.5px 5px; font-size:9px; vertical-align:middle; }
.lbl { font-weight:700; white-space:nowrap; }
.bar { font-weight:900; text-align:center; text-transform:uppercase; font-size:9.5px; padding:3px; }

.texto { border:1px solid #000; padding:12px; min-height:72px;
  font-size:10px; line-height:1.8; white-space:pre-line; margin:8px 0; }
.fecha-txt { font-size:10px; margin:8px 0; }

.firma { margin-top:50px; text-align:center; }
.firma-linea { border-top:1px solid #000; width:280px; margin:0 auto 4px; }
.firma-nombre { font-weight:900; font-size:10px; text-transform:uppercase; }
.firma-cargo { font-size:9.5px; }

@media print { body { padding:10px 18px; } }
</style>
</head>
<body>

<div class="header">
  <div class="header-logo">
    <img src="${logoUrl}" alt="Centir"
      onerror="this.style.display='none';this.parentElement.querySelector('.logo-txt').style.display='block'">
    <div class="logo-txt">Centir</div>
  </div>
  <div class="header-info">
    <div class="empresa">Centro Integral de Rehabilitacion<br>del Sur S.A.S CE</div>
    <div class="sub">
      CALLE 34 NRO 63-56 LOS CONQUISTADORES - 3209280<br>
      Nit 900250084-5 &nbsp;&nbsp; Cod. Habilitación 050011075102
    </div>
  </div>
</div>

<div class="titulo">${titulo}</div>

<table>
  <tr>
    <td class="lbl" style="width:108px">No. H. C.</td>
    <td>${paciente.numeroHC || paciente.numDoc || ''}</td>
    <td class="lbl" style="width:50px">FECHA</td>
    <td>${fmtFecha(fechaObj)}</td>
    <td class="lbl" style="width:65px">ADMISIÓN</td>
    <td>${control.admisionId || ''}</td>
    <td class="lbl" style="width:85px">CONSECUTIVO</td>
    <td></td>
  </tr>
  <tr>
    <td class="lbl">FECHA INGRESO</td>
    <td>${fmtFecha(fechaObj)}</td>
    <td class="lbl">FECHA SALIDA</td>
    <td>${fechaFin}</td>
    <td class="lbl">TIPO ATENCIÓN</td>
    <td>AMBULATORIO</td>
    <td class="lbl">GRUPO SERVICIOS</td>
    <td>CONSULTA EXTERNA</td>
  </tr>
  <tr>
    <td class="lbl">ORIGEN INCAPACIDAD</td>
    <td>COMUN</td>
    <td class="lbl">MODALIDAD DEL SERVICIO</td>
    <td>INTRAMURAL</td>
    <td class="lbl">PRÓRROGA</td>
    <td>${constancia.prorroga ? 'SÍ' : 'NO'}</td>
    <td class="lbl">INC. RETROACTIVA</td>
    <td></td>
  </tr>
</table>

<table>
  <tr><td colspan="4" class="bar">IDENTIFICACIÓN DEL PACIENTE</td></tr>
  <tr>
    <td class="lbl" style="width:108px">PACIENTE</td>
    <td colspan="3">${paciente.nombre || ''}</td>
  </tr>
  <tr>
    <td class="lbl">LUGAR NAC.</td>
    <td>${paciente.ciudad || ''}</td>
    <td class="lbl" style="width:70px">DOC. ID.</td>
    <td>${(paciente.tipoDoc || '') + (paciente.tipoDoc ? ' ' : '') + (paciente.numDoc || '')}</td>
  </tr>
  <tr>
    <td class="lbl">E. CIVIL</td>
    <td>${paciente.estadoCivil || 'NO HAY INFORMACIÓN'}</td>
    <td class="lbl">FEC. NAC.</td>
    <td>${paciente.fechaNacimiento || ''}</td>
  </tr>
  <tr>
    <td class="lbl">OCUPACIÓN</td>
    <td>${paciente.ocupacion || 'NO HAY INFORMACIÓN'}</td>
    <td class="lbl">EDAD</td>
    <td>${paciente.edad || ''}</td>
  </tr>
  <tr>
    <td class="lbl">CIUDAD</td>
    <td>${paciente.ciudad || ''}</td>
    <td class="lbl">SEXO</td>
    <td>${paciente.sexo || ''}</td>
  </tr>
  <tr>
    <td class="lbl">DOMICILIO</td>
    <td>${paciente.direccion || ''}</td>
    <td class="lbl">BARRIO</td>
    <td>${paciente.barrio || ''}</td>
  </tr>
  <tr>
    <td class="lbl">REGIMEN</td>
    <td>${paciente.regimen || paciente.estrato || ''}</td>
    <td class="lbl">TELÉFONO</td>
    <td>${paciente.telefono || ''}</td>
  </tr>
  <tr>
    <td class="lbl">EPS</td>
    <td>${paciente.empresa || ''}</td>
    <td class="lbl">CAUSA EXTERNA</td>
    <td>${causaExternaTexto(control.causaExterna)}</td>
  </tr>
  <tr>
    <td class="lbl">FECHA INICIO</td>
    <td>${fmtFecha(fechaObj)}</td>
    <td class="lbl">DX PRINCIPAL</td>
    <td>${dxPrincipal(control)}</td>
  </tr>
  <tr>
    <td class="lbl">FECHA FIN</td>
    <td>${fechaFin}</td>
    <td class="lbl">DX REL</td>
    <td></td>
  </tr>
</table>

<div class="texto">${texto}</div>

<p class="fecha-txt">Para constancia se firma el día ${fechaFirma}</p>

<div class="firma">
  <br><br>
  <div class="firma-linea"></div>
  <div class="firma-nombre">${medico.nombre || ''}</div>
  <div class="firma-cargo">${medico.especialidad || ''}</div>
  <div class="firma-cargo">C.C. ${medico.numDoc || ''}</div>
  ${medico.registro && !medico.registro.startsWith('$2a$') ? `<div class="firma-cargo">Reg. ${medico.registro}</div>` : ''}
</div>

</body>
</html>`

  const win = window.open('', '_blank', 'width=900,height=750')
  if (win) {
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 700)
  }
}

export function SectionConstancias({ controlId, constancias, onChange, paciente, medico, control }: Props) {
  const [guardando, setGuardando] = useState<string | null>(null)

  const addConstancia = () => {
    const now = new Date()
    onChange([...constancias, {
      controlId,
      tipo: '', fecha: now.toISOString().split('T')[0],
      hora: now.toTimeString().slice(0, 5),
      dias: '', prorroga: false, detalle: '',
    }])
  }

  const updateConstancia = (i: number, field: keyof ConstanciaItem, val: any) => {
    const list = [...constancias]
    list[i] = { ...list[i], [field]: val }
    onChange(list)
  }

  const removeConstancia = (i: number) => {
    onChange(constancias.filter((_, idx) => idx !== i))
  }

  const handleGrabarImprimir = async (i: number) => {
    const c = constancias[i]
    if (!c.tipo)    { toast.error('Selecciona el tipo de constancia'); return }
    if (!c.detalle) { toast.error('El campo detalle es obligatorio'); return }

    // Historia nueva — el controlId llega vacío, solo previsualizar
    if (!controlId) {
      toast('La constancia se guardará automáticamente al grabar la historia. Abriendo previsualización...', { duration: 4000 })
      setTimeout(() => imprimirConstancia(c, paciente, medico, control), 400)
      return
    }

    setGuardando(`grabando-${i}`)
    try {
      const token = tokenStorage.get()
      const payload = { controlId, tipo: c.tipo, fecha: c.fecha, hora: c.hora,
        dias: c.dias || null, prorroga: c.prorroga, detalle: c.detalle }

      let saved: ConstanciaItem
      if (c.id) {
        const res = await axios.put(`${API_URL}/api/constancias/${c.id}`, payload,
          { headers: { Authorization: `Bearer ${token}` } })
        saved = { ...c, ...res.data }
      } else {
        const res = await axios.post(`${API_URL}/api/constancias`, payload,
          { headers: { Authorization: `Bearer ${token}` } })
        saved = { ...c, id: res.data.id }
      }

      const list = [...constancias]
      list[i] = saved
      onChange(list)
      toast.success('Constancia guardada')

      if (window.confirm('¿Desea imprimir la constancia ahora?')) {
        imprimirConstancia(saved, paciente, medico, control)
      }
    } catch {
      toast.error('Error al guardar la constancia')
    } finally {
      setGuardando(null)
    }
  }

  const handleImprimirCopia = (i: number) => {
    const c = constancias[i]
    if (!c.tipo) { toast.error('Completa el tipo de constancia'); return }
    imprimirConstancia(c, paciente, medico, control)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {constancias.map((c, i) => (
        <div key={i} style={{ border: '1.5px solid var(--c-border)', borderRadius: 10, padding: 16, background: '#f8fafc' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--c-primary)' }}>
              Constancia #{i + 1}
              {c.id && <span style={{ fontSize: 10, color: '#16a34a', marginLeft: 6 }}>✓ Guardada</span>}
              {!controlId && <span style={{ fontSize: 10, color: '#f59e0b', marginLeft: 6 }}>— se guardará al grabar la historia</span>}
            </span>
            <button className="btn-danger" onClick={() => removeConstancia(i)}><Trash2 size={13} /></button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 1fr', gap: 12, marginBottom: 12 }}>
            <Field label="Fecha" value={c.fecha} onChange={v => updateConstancia(i, 'fecha', v)} type="date" />
            <Field label="Hora" value={c.hora} onChange={v => updateConstancia(i, 'hora', v)} placeholder="HH:MM" />
            <div className="field-group">
              <label className="field-label">Tipo *</label>
              <select className="field-input" value={c.tipo}
                onChange={e => updateConstancia(i, 'tipo', e.target.value)}>
                <option value="">Seleccionar...</option>
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <Field label="Días" value={c.dias} onChange={v => updateConstancia(i, 'dias', v)}
                placeholder="Ej: 2" disabled={c.tipo !== 'INCAPACIDADES'} />
              {c.tipo === 'INCAPACIDADES' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6,
                  fontSize: 12, fontWeight: 600, color: '#dc2626', cursor: 'pointer' }}>
                  <input type="checkbox" checked={c.prorroga}
                    onChange={e => updateConstancia(i, 'prorroga', e.target.checked)}
                    style={{ width: 14, height: 14, accentColor: '#dc2626' }} />
                  Prórroga
                </label>
              )}
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <Field label="Detalle *" value={c.detalle} onChange={v => updateConstancia(i, 'detalle', v)}
              type="textarea" rows={3}
              placeholder={
                c.tipo === 'INCAPACIDADES' ? 'Ej: DX DOLOR LUMBAR AGUDO, INCAPACIDAD POR 3 DÍAS'
                : c.tipo === 'PLAN DE MANEJO DE REHABILITACIÓN' ? 'Describe el plan de manejo...'
                : 'Describe el contenido de la constancia...'
              } />
          </div>

          {c.tipo && c.detalle && (
            <div style={{ background: '#f0f7ff', border: '1px solid #e0effe',
              borderRadius: 8, padding: '10px 14px', marginBottom: 14,
              fontSize: 11, color: '#1a2234', lineHeight: 1.7 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#0072c8',
                textTransform: 'uppercase', marginBottom: 4 }}>Vista previa del texto</div>
              <div style={{ whiteSpace: 'pre-line' }}>{generarTextoPDF(c, control)}</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => handleGrabarImprimir(i)}
              disabled={guardando === `grabando-${i}`}
              style={{ display: 'flex', alignItems: 'center', gap: 6,
                background: 'linear-gradient(135deg, #0072c8, #0c91ea)',
                color: 'white', border: 'none', borderRadius: 8,
                padding: '8px 16px', fontSize: 13, fontWeight: 600,
                cursor: 'pointer', opacity: guardando === `grabando-${i}` ? 0.6 : 1 }}>
              <Save size={14} />
              {guardando === `grabando-${i}` ? 'Guardando...' : 'Grabar / Imprimir'}
            </button>

            {c.id && (
              <button onClick={() => handleImprimirCopia(i)}
                style={{ display: 'flex', alignItems: 'center', gap: 6,
                  background: 'white', color: '#0072c8',
                  border: '1.5px solid #0072c8', borderRadius: 8,
                  padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <Printer size={14} />
                Imprimir Copia
              </button>
            )}
          </div>
        </div>
      ))}

      <button className="btn-secondary" onClick={addConstancia} style={{ alignSelf: 'flex-start' }}>
        <Plus size={15} /> Agregar constancia
      </button>

      {constancias.length === 0 && (
        <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--c-muted)',
          background: 'white', borderRadius: 10, border: '1.5px dashed #e0effe' }}>
          <Printer size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
          <div style={{ fontSize: 13 }}>No hay constancias registradas</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>Agrega incapacidades, constancias o planes de manejo</div>
        </div>
      )}
    </div>
  )
}
