import { useMemo } from 'react'
import { Antecedente } from '@/features/hce/types/historia'
import { parsearAlergias } from '@/features/hce/components/BuscadorAlergiaMedicamento'

export function useMedicamentosAlergia(antecedentes: Antecedente[]) {
  const palabrasAlergenicas = useMemo(() => {
    const alergias = antecedentes
      .filter(a => a.tipo === 'ALERGIAS A MEDICAMENTOS')
      .flatMap(a => parsearAlergias(a.descripcion))
      .map(a => {
        if (a.tipo === 'medicamento' && a.nombreGenerico) {
          // Principio activo extraído del catálogo
          return a.nombreGenerico.toLowerCase().trim()
        }
        if (a.tipo === 'otro' && a.descripcionCompleta) {
          // Texto libre — extraer palabras significativas (> 3 chars)
          return a.descripcionCompleta
            .toLowerCase()
            .trim()
            .split(/[\s,+/]+/)
            .filter(p => p.length > 3)
            .join(' ')
        }
        return null
      })
      .filter((p): p is string => !!p && p.length > 0)

    return [...new Set(alergias)]
  }, [antecedentes])

  /**
   * Verifica si un medicamento está bloqueado por alergia.
   * Retorna el texto del alérgeno que lo bloquea, o null si no está bloqueado.
   */
  const verificarAlergia = (nombreMedicamento: string): string | null => {
    if (!nombreMedicamento || palabrasAlergenicas.length === 0) return null
    const nombre = nombreMedicamento.toLowerCase()
    for (const palabras of palabrasAlergenicas) {
      const tokens = palabras.split(/\s+/).filter(p => p.length > 3)
      // Basta con que UNA de las palabras clave esté en el nombre
      const coincide = tokens.some(token => nombre.includes(token))
      if (coincide) return palabras
    }
    return null
  }

  return {
    palabrasAlergenicas,
    tieneAlergias: palabrasAlergenicas.length > 0,
    verificarAlergia,
  }
}