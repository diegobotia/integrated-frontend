import { useMemo, useState } from 'react'
import {
  BLOOD_TYPE_OPTIONS,
  DOCUMENT_TYPES,
  EDUCATION_LEVEL_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  VENUES,
} from '@/features/appointments/advisor/constants/custom-appointment-options'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import type {
  TherapyAppointmentFormContext,
  TherapyPatientPersonalData,
  TherapyPatientSearchFormData,
} from '@/features/appointments/types/therapy-appointment'

interface TherapyAppointmentFormProps {
  onBack: () => void
  onContinue: (context: TherapyAppointmentFormContext) => void
}

const THERAPY_TYPE_OPTIONS = ['Terapia Fisica', 'Terapia Ocupacional'] as const

const EMPTY_PATIENT_DATA: TherapyPatientPersonalData = {
  fullName: '',
  birthDate: '',
  gender: '',
  maritalStatus: '',
  occupation: '',
  bloodType: '',
  educationLevel: '',
  socialLevel: '',
  nationality: '',
  phone: '',
  address: '',
}

export function TherapyAppointmentForm({
  onBack,
  onContinue,
}: TherapyAppointmentFormProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])

  const [searchData, setSearchData] = useState<TherapyPatientSearchFormData>({
    documentType: '',
    documentNumber: '',
  })
  const [patientId, setPatientId] = useState('')
  const [patientData, setPatientData] =
    useState<TherapyPatientPersonalData>(EMPTY_PATIENT_DATA)
  const [isPatientLocked, setIsPatientLocked] = useState(false)
  const [therapyType, setTherapyType] = useState('')
  const [venue, setVenue] = useState('')
  const [searchMessage, setSearchMessage] = useState('')
  const [isSearchingPatient, setIsSearchingPatient] = useState(false)

  const isFormComplete = useMemo(() => {
    const hasSearch = Boolean(
      searchData.documentType.trim() && searchData.documentNumber.trim(),
    )
    const hasPatientData = Object.values(patientData).every(
      (value) => value.trim() !== '',
    )
    const hasResolvedPatient = patientId.trim() !== ''

    return hasSearch && hasPatientData && hasResolvedPatient && Boolean(therapyType && venue)
  }, [patientData, patientId, searchData, therapyType, venue])

  const updateSearchField = (
    field: keyof TherapyPatientSearchFormData,
    value: string,
  ) => {
    setSearchData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const updatePatientField = (
    field: keyof TherapyPatientPersonalData,
    value: string,
  ) => {
    setPatientData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleSearchPatient = async () => {
    setSearchMessage('')
    try {
      setIsSearchingPatient(true)
      const foundPatient = await advisorAppointmentService.findPatientByDocument(
        searchData,
      )
      if (!foundPatient) {
        setPatientData(EMPTY_PATIENT_DATA)
        setPatientId('')
        setIsPatientLocked(false)
        setSearchMessage(
          'Paciente no encontrado. Puedes ingresar los datos manualmente.',
        )
        return
      }

      setPatientData(foundPatient.personalData)
      setPatientId(foundPatient.id ?? '')
      setIsPatientLocked(true)
      setSearchMessage('Paciente encontrado. Datos personales autocompletados.')
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No fue posible buscar el paciente.'
      setSearchMessage(message)
      setPatientId('')
      setIsPatientLocked(false)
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

      <h1 className="text-2xl font-semibold text-slate-900">Agendar Terapias</h1>
      <p className="mt-2 text-sm text-slate-600">
        Ingresa los datos del paciente y define el tipo de terapia.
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
            patientData,
            therapyType,
            venue,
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
                {DOCUMENT_TYPES.map((documentType) => (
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
            onClick={handleSearchPatient}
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
          <fieldset disabled={isPatientLocked}>
            <div
              className={`grid gap-4 md:grid-cols-2 ${isPatientLocked ? 'opacity-70' : ''}`}
            >
              <label className="space-y-1 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">
                  Nombre completo
                </span>
                <input
                  type="text"
                  value={patientData.fullName}
                  onChange={(event) =>
                    updatePatientField('fullName', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Fecha de nacimiento
                </span>
                <input
                  type="date"
                  value={patientData.birthDate}
                  onChange={(event) =>
                    updatePatientField('birthDate', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Genero</span>
                <select
                  value={patientData.gender}
                  onChange={(event) =>
                    updatePatientField('gender', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                >
                  <option value="">Seleccionar genero</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Estado civil
                </span>
                <select
                  value={patientData.maritalStatus}
                  onChange={(event) =>
                    updatePatientField('maritalStatus', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                >
                  <option value="">Seleccionar estado civil</option>
                  {MARITAL_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Ocupacion</span>
                <input
                  type="text"
                  value={patientData.occupation}
                  onChange={(event) =>
                    updatePatientField('occupation', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Direccion</span>
                <input
                  type="text"
                  value={patientData.address}
                  onChange={(event) =>
                    updatePatientField('address', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Telefono</span>
                <input
                  type="tel"
                  value={patientData.phone}
                  onChange={(event) => updatePatientField('phone', event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Grupo sanguineo
                </span>
                <select
                  value={patientData.bloodType}
                  onChange={(event) =>
                    updatePatientField('bloodType', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                >
                  <option value="">Seleccionar grupo</option>
                  {BLOOD_TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Escolaridad
                </span>
                <select
                  value={patientData.educationLevel}
                  onChange={(event) =>
                    updatePatientField('educationLevel', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                >
                  <option value="">Seleccionar escolaridad</option>
                  {EDUCATION_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Estrato</span>
                <input
                  type="text"
                  value={patientData.socialLevel}
                  onChange={(event) =>
                    updatePatientField('socialLevel', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>

              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Nacionalidad
                </span>
                <input
                  type="text"
                  value={patientData.nationality}
                  onChange={(event) =>
                    updatePatientField('nationality', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
                />
              </label>
            </div>
          </fieldset>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Terapia y Sede</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Tipo de terapia
              </span>
              <select
                value={therapyType}
                onChange={(event) => setTherapyType(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar tipo</option>
                {THERAPY_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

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
            Continuar
          </button>
        </div>
      </form>
    </section>
  )
}
