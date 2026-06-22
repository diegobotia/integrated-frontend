'use client'

import { AlertTriangle } from 'lucide-react'
import type { HistoriaClinica } from '@/features/hce/types/historia'

interface AlertaClinica {
  id: string
  texto: string
  nivel: 'rojo' | 'naranja' | 'amarillo'
}

function calcularEdad(fecha?: string): number | null {
  if (!fecha) return null
  const nacimiento = new Date(fecha)
  if (Number.isNaN(nacimiento.getTime())) return null
  const hoy = new Date()
  let edad = hoy.getFullYear() - nacimiento.getFullYear()
  const mes = hoy.getMonth() - nacimiento.getMonth()
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--
  return edad
}

export function calcularAlertas(historia: HistoriaClinica, tieneAlergias = false): AlertaClinica[] {
  const fechaNacimiento =
    historia.paciente?.fechaNacimiento ||
    historia.paciente?.fecha_nacimiento ||
    historia.pacienteFechaNacimiento
  const edad = calcularEdad(fechaNacimiento)
  const antecedentesTexto = (historia.antecedentes || [])
    .map(a => `${a.tipo} ${a.descripcion}`)
    .join(' ')
    .toLowerCase()
  const discapacidad = historia.paciente?.discapacidad || (historia as any).pacienteDiscapacidad

  const alertas: AlertaClinica[] = []
  if (tieneAlergias) alertas.push({ id: 'alergias', texto: 'Alergias registradas', nivel: 'rojo' })
  if ((edad !== null && edad > 65) || antecedentesTexto.includes('caida') || antecedentesTexto.includes('caídas') || antecedentesTexto.includes('caidas')) {
    alertas.push({ id: 'riesgo-caida', texto: 'Riesgo de caída', nivel: 'naranja' })
  }
  if (edad !== null && edad < 18) alertas.push({ id: 'menor', texto: 'Menor de edad', nivel: 'amarillo' })
  if (edad !== null && edad >= 65) alertas.push({ id: 'adulto-mayor', texto: 'Adulto mayor', nivel: 'amarillo' })
  if (discapacidad && discapacidad.toUpperCase() !== 'NINGUNA') {
    alertas.push({ id: 'discapacidad', texto: `Discapacidad: ${discapacidad}`, nivel: 'naranja' })
  }
  return alertas
}

export function AlertasClinicas({ historia, tieneAlergias }: { historia: HistoriaClinica; tieneAlergias?: boolean }) {
  const alertas = calcularAlertas(historia, !!tieneAlergias)
  if (alertas.length === 0) return null

  const styles = {
    rojo: { bg: '#fef2f2', border: '#fca5a5', color: '#b91c1c' },
    naranja: { bg: '#fff7ed', border: '#fed7aa', color: '#c2410c' },
    amarillo: { bg: '#fefce8', border: '#fde68a', color: '#854d0e' },
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
      {alertas.map(alerta => {
        const s = styles[alerta.nivel]
        return (
          <span key={alerta.id} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: s.bg, border: `1px solid ${s.border}`, color: s.color,
            borderRadius: 999, padding: '5px 10px', fontSize: 12, fontWeight: 700,
          }}>
            <AlertTriangle size={13} />
            {alerta.texto}
          </span>
        )
      })}
    </div>
  )
}
