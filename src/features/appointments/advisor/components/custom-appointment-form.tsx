import {
  BLOOD_TYPE_OPTIONS,
  DOCUMENT_TYPES,
  EDUCATION_LEVEL_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  SPECIALTIES,
  VENUES,
} from '@/features/appointments/advisor/constants/custom-appointment-options'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import type {
  CustomAppointmentContext,
  PatientPersonalData,
  PatientSearchFormData,
} from '@/features/appointments/types/custom-appointment'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'

interface CustomAppointmentFormProps {
  onBack: () => void
  onContinue: (context: CustomAppointmentContext) => void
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

export function CustomAppointmentForm({
  onBack,
  onContinue,
}: CustomAppointmentFormProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])
  const [searchData, setSearchData] = useState<PatientSearchFormData>({
    documentType: '',
    documentNumber: '',
  })
  const [personalData, setPersonalData] =
    useState<PatientPersonalData>(EMPTY_PERSONAL_DATA)
  const [patientId, setPatientId] = useState('')
  const [isPersonalDataLocked, setIsPersonalDataLocked] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [isSearchingPatient, setIsSearchingPatient] = useState(false)
  const [specialty, setSpecialty] = useState('')
  const [venue, setVenue] = useState('')

  const isFormComplete = useMemo(() => {
    const hasSearchData =
      searchData.documentType.trim() !== '' && searchData.documentNumber.trim() !== ''
    const hasPersonalData = Object.values(personalData).every(
      (value) => value.trim() !== '',
    )
    const hasResolvedPatient = patientId.trim() !== ''

    return (
      hasSearchData &&
      hasPersonalData &&
      hasResolvedPatient &&
      specialty.trim() !== '' &&
      venue.trim() !== ''
    )
  }, [patientId, personalData, searchData, specialty, venue])

  const updateSearchField = (
    field: keyof PatientSearchFormData,
    value: string,
  ) => {
    setSearchData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const updatePersonalField = (
    field: keyof PatientPersonalData,
    value: string,
  ) => {
    setPersonalData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  
  const handleSearchPatient = async () => {
    setSearchMessage('')
    const normalizedDocumentNumber = searchData.documentNumber.trim()
    if (!searchData.documentType || !normalizedDocumentNumber) {
      setSearchMessage('Selecciona tipo y número de documento para buscar.')
      setIsPersonalDataLocked(false)
      return
    }

    try {
      setIsSearchingPatient(true)
      const foundPatient = await advisorAppointmentService.findPatientByDocument({
        ...searchData,
        documentNumber: normalizedDocumentNumber,
      })
      if (!foundPatient) {
        setPersonalData(EMPTY_PERSONAL_DATA)
        setPatientId('')
        setIsPersonalDataLocked(false)
        setSearchMessage(
          'Paciente no encontrado. Puedes diligenciar los datos manualmente.',
        )
        return
      }

      setPersonalData(foundPatient.personalData)
      setPatientId(foundPatient.id ?? '')
      setIsPersonalDataLocked(true)
      setSearchMessage('Paciente encontrado.')
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No fue posible buscar el paciente.'
      setSearchMessage(message)
      setPatientId('')
      setIsPersonalDataLocked(false)
    } finally {
      setIsSearchingPatient(false)
    }
  }


  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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
      patientData: {
        ...personalData,
      },
      patientFullName: personalData.fullName.trim(),
      specialty,
      venue,
    })
  }
  
/* Formulario de agendamiento de cita personalizada */ 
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

      <h1 className="text-2xl font-semibold text-slate-900">
        Agendar Cita Personalizada
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-8">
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
                Numero de cedula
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
            <button
              type="button"
              onClick={handleSearchPatient}
              disabled={isSearchingPatient}
              className="w-full rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300 md:w-auto"
            >
              {isSearchingPatient ? 'Buscando...' : 'Buscar Paciente'}
            </button>
          </div>
          {searchMessage ? (
            <p className="text-sm text-slate-600">{searchMessage}</p>
          ) : null}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Datos Paciente</h2>
          <fieldset disabled={isPersonalDataLocked}>
            <div
              className={`grid gap-4 md:grid-cols-2 ${isPersonalDataLocked ? 'opacity-70' : ''}`}
            >
            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">
                Nombre completo
              </span>
              <input
                type="text"
                value={personalData.fullName}
                onChange={(event) =>
                  updatePersonalField('fullName', event.target.value)
                }
                placeholder="Ingrese nombre completo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Fecha de nacimiento
              </span>
              <input
                type="date"
                value={personalData.birthDate}
                onChange={(event) =>
                  updatePersonalField('birthDate', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Genero</span>
              <select
                value={personalData.gender}
                onChange={(event) =>
                  updatePersonalField('gender', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar genero</option>
                {GENDER_OPTIONS.map((genderOption) => (
                  <option key={genderOption.value} value={genderOption.value}>
                    {genderOption.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Estado civil
              </span>
              <select
                value={personalData.maritalStatus}
                onChange={(event) =>
                  updatePersonalField('maritalStatus', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar estado civil</option>
                {MARITAL_STATUS_OPTIONS.map((maritalStatus) => (
                  <option key={maritalStatus.value} value={maritalStatus.value}>
                    {maritalStatus.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Ocupacion</span>
              <input
                type="text"
                value={personalData.occupation}
                onChange={(event) =>
                  updatePersonalField('occupation', event.target.value)
                }
                placeholder="Ingrese ocupacion"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Direccion</span>
              <input
                type="text"
                value={personalData.address}
                onChange={(event) =>
                  updatePersonalField('address', event.target.value)
                }
                placeholder="Ingrese direccion"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Telefono</span>
              <input
                type="tel"
                value={personalData.phone}
                onChange={(event) =>
                  updatePersonalField('phone', event.target.value)
                }
                placeholder="Ingrese telefono"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Grupo sanguineo
              </span>
              <select
                value={personalData.bloodType}
                onChange={(event) =>
                  updatePersonalField('bloodType', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar grupo</option>
                {BLOOD_TYPE_OPTIONS.map((bloodType) => (
                  <option key={bloodType} value={bloodType}>
                    {bloodType}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Escolaridad
              </span>
              <select
                value={personalData.educationLevel}
                onChange={(event) =>
                  updatePersonalField('educationLevel', event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar escolaridad</option>
                {EDUCATION_LEVEL_OPTIONS.map((educationLevel) => (
                  <option key={educationLevel.value} value={educationLevel.value}>
                    {educationLevel.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Estrato</span>
              <input
                type="text"
                value={personalData.socialLevel}
                onChange={(event) =>
                  updatePersonalField('socialLevel', event.target.value)
                }
                placeholder="Ingrese estrato"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Nacionalidad
              </span>
              <input
                type="text"
                value={personalData.nationality}
                onChange={(event) =>
                  updatePersonalField('nationality', event.target.value)
                }
                placeholder="Ingrese nacionalidad"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              />
            </label>
            </div>
          </fieldset>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Especialidad y Sede
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">
                Especialidad
              </span>
              <select
                value={specialty}
                onChange={(event) => setSpecialty(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
              >
                <option value="">Seleccionar especialidad</option>
                {SPECIALTIES.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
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
                {VENUES.map((venue) => (
                  <option key={venue} value={venue}>
                    {venue}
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
            Ver disponibilidad
          </button>
        </div>
      </form>
    </section>
  )
}
