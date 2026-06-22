import { SectionTerapia } from './SectionTerapia'
import type { EvolucionTerapiaItem, HistoriaClinica } from '@/features/hce/types/historia'

export function SectionTerapiaFisica(props: {
  value?: EvolucionTerapiaItem[]
  onChange: (value: EvolucionTerapiaItem[]) => void
  controlId?: string
  profesionalNombre?: string
  profesionalRegistro?: string
  diagnosticoPrincipal?: string
  historia?: HistoriaClinica
}) {
  return <SectionTerapia {...props} tipoAtencion="TERAPIA_FISICA" />
}
