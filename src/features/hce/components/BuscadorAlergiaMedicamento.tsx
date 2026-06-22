'use client'
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { tokenStorage } from '@/shared/services/httpClient'
import { AlertTriangle, X, Plus } from 'lucide-react'

export interface AlergiaItem {
  tipo: 'medicamento' | 'otro'
  nombreGenerico: string   // principio activo para el LIKE
  descripcionCompleta: string // texto que se muestra
}

interface Props {
  value: string            // descripción guardada en el antecedente
  onChange: (value: string, alergias: AlergiaItem[]) => void
}

interface MedicamentoOpcion {
  nombre_generico: string
  nombre_comercial: string
}

const API_URL = process.env.NEXT_PUBLIC_HCE_API_URL || 'http://localhost:8080'

/**
 * Extrae la primera palabra significativa del nombre genérico
 * para usarla como clave de búsqueda en el bloqueo LIKE.
 * Ej: "Ibuprofeno 400 mg" → "Ibuprofeno"
 *     "Acetaminofén + Codeína" → "Acetaminofén"
 */
export function extraerPrincipioActivo(nombreGenerico: string): string {
  const limpio = nombreGenerico
    .replace(/\d+\s*(mg|mgrs?|ml|g|mcg|%)/gi, '')
    .replace(/\+.*/g, '')        // quitar todo desde el +
    .replace(/\(.*?\)/g, '')     // quitar paréntesis
    .trim()
  // Tomar las primeras 2 palabras significativas
  const palabras = limpio.split(/\s+/).filter(p => p.length > 2)
  return palabras.slice(0, 2).join(' ').toLowerCase()
}

/**
 * Parsea la descripción guardada en el antecedente para reconstruir
 * la lista de alergias (usado al cargar una historia existente).
 * Formato guardado: "Ibuprofeno (Ibuprofeno 400 mg)|Otro: látex"
 */
export function parsearAlergias(descripcion: string): AlergiaItem[] {
  if (!descripcion) return []
  return descripcion.split('|').map(item => {
    item = item.trim()
    if (item.startsWith('Otro:')) {
      return { tipo: 'otro' as const, nombreGenerico: '', descripcionCompleta: item.replace('Otro:', '').trim() }
    }
    const match = item.match(/^(.+?)\s*\((.+?)\)$/)
    if (match) {
      return { tipo: 'medicamento' as const, nombreGenerico: extraerPrincipioActivo(match[2]), descripcionCompleta: match[2] }
    }
    return { tipo: 'medicamento' as const, nombreGenerico: extraerPrincipioActivo(item), descripcionCompleta: item }
  }).filter(a => a.descripcionCompleta)
}

/**
 * Serializa la lista de alergias a string para guardar en descripción
 */
export function serializarAlergias(alergias: AlergiaItem[]): string {
  return alergias.map(a => {
    if (a.tipo === 'otro') return `Otro: ${a.descripcionCompleta}`
    return `${a.nombreGenerico} (${a.descripcionCompleta})`
  }).join('|')
}

export function BuscadorAlergiaMedicamento({ value, onChange }: Props) {
  const [alergias, setAlergias] = useState<AlergiaItem[]>(() => parsearAlergias(value))
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState<MedicamentoOpcion[]>([])
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [otroTexto, setOtroTexto] = useState('')
  const [mostrarOtro, setMostrarOtro] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setAlergias(parsearAlergias(value))
  }, [value])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setAbierto(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const buscar = async (q: string) => {
    if (!q.trim()) { setResultados([]); setAbierto(false); return }
    try {
      setCargando(true)
      const token = tokenStorage.get()
      const res = await axios.get(`${API_URL}/api/medicamentos`, {
        params: { q },
        headers: { Authorization: `Bearer ${token}` }
      })
      setResultados(res.data)
      setAbierto(true)
    } catch {
      setResultados([])
    } finally {
      setCargando(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => buscar(val), 300)
  }

  const agregarMedicamento = (med: MedicamentoOpcion) => {
    const principio = extraerPrincipioActivo(med.nombre_generico)
    // Verificar que no esté ya en la lista
    if (alergias.some(a => a.nombreGenerico === principio)) {
      setQuery(''); setAbierto(false); return
    }
    const nuevas: AlergiaItem[] = [...alergias, {
      tipo: 'medicamento',
      nombreGenerico: principio,
      descripcionCompleta: med.nombre_generico,
    }]
    setAlergias(nuevas)
    onChange(serializarAlergias(nuevas), nuevas)
    setQuery(''); setAbierto(false)
  }

  const agregarOtro = () => {
    if (!otroTexto.trim()) return
    const nuevas: AlergiaItem[] = [...alergias, {
      tipo: 'otro',
      nombreGenerico: '',
      descripcionCompleta: otroTexto.trim(),
    }]
    setAlergias(nuevas)
    onChange(serializarAlergias(nuevas), nuevas)
    setOtroTexto('')
    setMostrarOtro(false)
  }

  const eliminar = (i: number) => {
    const nuevas = alergias.filter((_, idx) => idx !== i)
    setAlergias(nuevas)
    onChange(serializarAlergias(nuevas), nuevas)
  }

  return (
    <div ref={wrapperRef}>
      {/* Alergias registradas */}
      {alergias.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {alergias.map((a, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: '#fef2f2', border: '1.5px solid #fca5a5',
              borderRadius: 20, padding: '4px 10px', fontSize: 12, color: '#dc2626',
            }}>
              <AlertTriangle size={11} />
              <span style={{ fontWeight: 600 }}>
                {a.tipo === 'otro' ? `Otro: ${a.descripcionCompleta}` : a.descripcionCompleta}
              </span>
              <button onClick={() => eliminar(i)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#dc2626', padding: 0, display: 'flex', alignItems: 'center'
              }}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Buscador */}
      <div style={{ position: 'relative', marginBottom: 8 }}>
        <input
          className="field-input"
          value={query}
          onChange={handleChange}
          onFocus={() => query && buscar(query)}
          placeholder="Buscar medicamento alérgeno por nombre genérico o comercial..."
          style={{ borderColor: '#fca5a5' }}
        />
        {cargando && (
          <div style={{ position: 'absolute', right: 12, top: 10, fontSize: 11, color: '#94a3b8' }}>
            Buscando...
          </div>
        )}
        {abierto && resultados.length > 0 && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
            background: 'white', border: '1.5px solid #fca5a5', borderRadius: 8,
            boxShadow: '0 4px 16px rgba(220,38,38,0.12)', maxHeight: 220, overflowY: 'auto'
          }}>
            {resultados.map((med, i) => (
              <button key={i} onClick={() => agregarMedicamento(med)}
                style={{
                  width: '100%', textAlign: 'left', background: 'none', border: 'none',
                  padding: '8px 14px', cursor: 'pointer', borderBottom: '1px solid #fef2f2',
                  transition: 'background 0.1s'
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fef2f2')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#dc2626' }}>{med.nombre_generico}</div>
                {med.nombre_comercial && (
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{med.nombre_comercial}</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Opción "Otro" */}
      {!mostrarOtro ? (
        <button
          onClick={() => setMostrarOtro(true)}
          style={{
            background: 'none', border: '1.5px dashed #fca5a5', borderRadius: 8,
            padding: '6px 14px', fontSize: 12, color: '#dc2626', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6
          }}>
          <Plus size={13} /> Agregar alérgeno no listado
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            className="field-input"
            value={otroTexto}
            onChange={e => setOtroTexto(e.target.value)}
            placeholder="Ej: látex, penicilina, yodo..."
            style={{ borderColor: '#fca5a5', flex: 1 }}
            onKeyDown={e => e.key === 'Enter' && agregarOtro()}
          />
          <button className="btn-primary" onClick={agregarOtro}
            style={{ background: '#dc2626', flexShrink: 0 }}>
            Agregar
          </button>
          <button className="btn-secondary" onClick={() => { setMostrarOtro(false); setOtroTexto('') }}
            style={{ flexShrink: 0 }}>
            Cancelar
          </button>
        </div>
      )}

      {alergias.length === 0 && (
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
          Sin alergias a medicamentos registradas aún.
        </div>
      )}
    </div>
  )
}