import { useMemo, useState } from 'react'
import {
  VENUES,
} from '@/features/appointments/advisor/constants/custom-appointment-options'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import { useOptions } from '@/shared/hooks/useOptions'
import type { PatientPersonalData, PatientSearchFormData } from '@/features/appointments/types/custom-appointment'
import type { MedicalBoardAppointmentFormContext } from '@/features/appointments/types/medical-board-appointment'

interface MedicalBoardAppointmentFormProps {
  onBack: () => void
  onContinue: (context: MedicalBoardAppointmentFormContext) => void
}

const EMPTY_PERSONAL_DATA: PatientPersonalData = {
  fullName: '',
  birthDate: '',
  gender: '',
  maritalStatus: '',
  occupation: '',
  address: '',
  phone: '',
  bloodType: '',
  educationLevel: '',
  socialLevel: '',
  nationality: '',
}

export function MedicalBoardAppointmentForm({
  onBack,
  onContinue,
}: MedicalBoardAppointmentFormProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])
  const { tiposIdentificacion } = useOptions()
  const [searchData, setSearchData] = useState<PatientSearchFormData>({
    documentType: '',
    documentNumber: '',
  })
  const [patientData, setPatientData] =
    useState<PatientPersonalData>(EMPTY_PERSONAL_DATA)
  const [patientId, setPatientId] = useState('')
  const [venue, setVenue] = useState('')
  const [reason, setReason] = useState('')
  const [searchMessage, setSearchMessage] = useState('')
  const [isSearchingPatient, setIsSearchingPatient] = useState(false)

  const isFormComplete = useMemo(() => {
    const hasSearch = Boolean(
      searchData.documentType.trim() && searchData.documentNumber.trim(),
    )
    return hasSearch && patientId.trim() !== '' && venue.trim() !== ''
  }, [patientData, patientId, searchData, venue])

  const personalSummaryItems = useMemo(
    () => [
      { label: 'Nombre completo', value: patientData.fullName },
      { label: 'Fecha de nacimiento', value: patientData.birthDate },
      { label: 'Genero', value: patientData.gender },
      { label: 'Estado civil', value: patientData.maritalStatus },
      { label: 'Ocupacion', value: patientData.occupation },
      { label: 'Telefono', value: patientData.phone },
      { label: 'Direccion', value: patientData.address },
      { label: 'Grupo sanguineo', value: patientData.bloodType },
      { label: 'Escolaridad', value: patientData.educationLevel },
      { label: 'Estrato', value: patientData.socialLevel },
      { label: 'Nacionalidad', value: patientData.nationality },
    ],
    [patientData],
  )

  const documentTypeOptions = useMemo(
    () =>
      tiposIdentificacion.map((tipo) => ({
        value: String(tipo.codigo),
        label: tipo.descripcion,
      })),
    [tiposIdentificacion],
  )

  const updateSearchField = (
    field: keyof PatientSearchFormData,
    value: string,
  ) => {
    setSearchData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const updatePatientField = (
    field: keyof PatientPersonalData,
    value: string,
  ) => {
    setPatientData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleSearchPatient = async () => {
    setSearchMessage('')
    const documentType = searchData.documentType.trim()
    const documentNumber = searchData.documentNumber.trim()
    if (!documentType || !documentNumber) {
      setSearchMessage('Selecciona tipo y número de documento para buscar.')
      setPatientId('')
      return
    }

    try {
      setIsSearchingPatient(true)
      const foundPatient = await advisorAppointmentService.findPatientByDocument({
        documentType,
        documentNumber,
      })
      if (!foundPatient) {
        setPatientData(EMPTY_PERSONAL_DATA)
        setPatientId('')
        setSearchMessage(
          'Paciente no encontrado. Solo se puede agendar con pacientes registrados.',
        )
        return
      }

      setPatientData(foundPatient.personalData)
      setPatientId(foundPatient.id ?? '')
      setSearchMessage('Paciente encontrado.')
    } catch (error) {
      setPatientId('')
      setSearchMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible buscar el paciente.',
      )
    } finally {
      setIsSearchingPatient(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-6 border-b border-slate-200 bg-white px-6 py-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Regresar
        </button>
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">Agendar Junta Medica</h1>
      <p className="mt-2 text-sm text-slate-600">
        Busca el paciente, valida sus datos y define sede para coordinar dos especialistas en el mismo horario.
      </p>

      <form
        className="mt-6 space-y-8"
        onSubmit={(event) => {
          event.preventDefault()
          if (!isFormComplete) {
            return
          }
          onContinue({
            patientId,
            searchData: {
              documentType: searchData.documentType.trim(),
              documentNumber: searchData.documentNumber.trim(),
            },
            patientData: { ...patientData },
            venue,
            reason: reason.trim(),
          })
        }}
      >
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Buscar Paciente</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Tipo de documento
              </span>
              <select
                value={searchData.documentType}
                onChange={(event) =>
                  updateSearchField('documentType', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar tipo</option>
                {documentTypeOptions.map((documentType) => (
                  <option key={documentType.value} value={documentType.value}>
                    {documentType.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Numero de documento
              </span>
              <input
                type="text"
                value={searchData.documentNumber}
                onChange={(event) =>
                  updateSearchField('documentNumber', event.target.value)
                }
                placeholder="Ingrese numero"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => void handleSearchPatient()}
            disabled={isSearchingPatient}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {isSearchingPatient ? 'Buscando...' : 'Buscar Paciente'}
          </button>

          {searchMessage ? (
            <p className="text-sm text-slate-600">{searchMessage}</p>
          ) : null}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Datos Paciente</h2>
          {!patientId ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Busca un paciente para ver su resumen.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {personalSummaryItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-800">{item.value || '—'}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Datos de la junta
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Sede</span>
              <select
                value={venue}
                onChange={(event) => setVenue(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar sede</option>
                {VENUES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">
                Motivo (opcional)
              </span>
              <textarea
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Describe el motivo de la junta medica"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>
          </div>
        </section>

        <div className="border-t border-slate-200 pt-6">
          {!isFormComplete ? (
            <p className="mb-3 text-sm text-amber-700">
              Completa todos los campos y busca un paciente existente para continuar.
            </p>
          ) : null}
          <button
            type="submit"
            disabled={!isFormComplete}
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            Continuar a disponibilidad conjunta
          </button>
        </div>
      </form>
    </section>
  )
}
