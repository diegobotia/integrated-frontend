import { useEffect, useMemo, useState } from 'react'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import { mapVenueLabelToSedeId } from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type {
  TherapyAppointmentAvailabilityContext,
  TherapyAppointmentFormContext,
  TherapyProgrammedSession,
  TherapyProfessionalOption,
} from '@/features/appointments/types/therapy-appointment'

interface TherapyAppointmentAvailabilityProps {
  formContext: TherapyAppointmentFormContext
  onBack: () => void
  onContinue: (context: TherapyAppointmentAvailabilityContext) => void
}

interface CalendarDay {
  key: string
  day: number | null
  isProgrammed: boolean
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function buildTherapyKeywords(therapyType: string): string[] {
  const normalized = normalizeText(therapyType)
  if (normalized.includes('ocupacional')) {
    return ['terapia ocupacional', 'ocupacional']
  }
  return ['terapia fisica', 'fisica']
}

function matchesTherapyType(therapyType: string, specialties: string[]): boolean {
  const keywords = buildTherapyKeywords(therapyType)
  if (keywords.length === 0) {
    return false
  }
  return specialties.some((specialty) => {
    const normalizedSpecialty = normalizeText(specialty)
    return keywords.some(
      (keyword) =>
        normalizedSpecialty.includes(keyword) || keyword.includes(normalizedSpecialty),
    )
  })
}

function buildMonthCalendar(month: string, sessions: TherapyProgrammedSession[]): CalendarDay[] {
  const [year, monthNumber] = month.split('-').map(Number)
  const daysInMonth = new Date(year, monthNumber, 0).getDate()
  const firstDayDate = new Date(year, monthNumber - 1, 1)
  const firstDayWeekIndex = (firstDayDate.getDay() + 6) % 7

  const scheduledDates = new Set(sessions.map((session) => session.date))

  const placeholders = Array.from({ length: firstDayWeekIndex }, (_, index) => ({
    key: `placeholder-${month}-${index}`,
    day: null,
    isProgrammed: false,
  }))

  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1
    const dayToken = String(day).padStart(2, '0')
    const isoDate = `${month}-${dayToken}`
    return {
      key: isoDate,
      day,
      isProgrammed: scheduledDates.has(isoDate),
    }
  })

  return [...placeholders, ...days]
}

export function TherapyAppointmentAvailability({
  formContext,
  onBack,
  onContinue,
}: TherapyAppointmentAvailabilityProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])
  const resolvedSedeId = useMemo(
    () => mapVenueLabelToSedeId(formContext.venue),
    [formContext.venue],
  )

  const [professionals, setProfessionals] = useState<TherapyProfessionalOption[]>([])
  const [selectedProfessionalId, setSelectedProfessionalId] = useState('')
  const [requestedSessions, setRequestedSessions] = useState('1')
  const [assignedSessions, setAssignedSessions] = useState<TherapyProgrammedSession[]>([])
  const [isLoadingProfessionals, setIsLoadingProfessionals] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let mounted = true

    const loadProfessionals = async () => {
      if (resolvedSedeId == null) {
        setProfessionals([])
        setErrorMessage('No se pudo resolver la sede seleccionada.')
        return
      }
      setIsLoadingProfessionals(true)
      setErrorMessage('')
      try {
        const byTherapyType = await advisorAppointmentService.listAvailableDoctors({
          specialty: formContext.therapyType,
          sedeId: resolvedSedeId ?? undefined,
        })
        const allBySede = await advisorAppointmentService.listAvailableDoctors({
          sedeId: resolvedSedeId ?? undefined,
        })
        const baseProfessionals = byTherapyType.length > 0 ? byTherapyType : allBySede
        const filteredProfessionals = baseProfessionals.filter((doctor) =>
          matchesTherapyType(formContext.therapyType, doctor.specialties ?? []),
        )
        if (!mounted) {
          return
        }
        setProfessionals(
          filteredProfessionals.map((doctor) => ({
            id: doctor.id,
            fullName: doctor.fullName,
            therapyTypes: [formContext.therapyType],
            venues: [formContext.venue],
          })),
        )
        if (filteredProfessionals.length === 0) {
          setErrorMessage(
            'No hay profesionales disponibles para el tipo de terapia seleccionado en esta sede.',
          )
        }
      } catch (error) {
        if (!mounted) {
          return
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No fue posible cargar profesionales disponibles.',
        )
      } finally {
        if (mounted) {
          setIsLoadingProfessionals(false)
        }
      }
    }

    void loadProfessionals()

    return () => {
      mounted = false
    }
  }, [advisorAppointmentService, formContext.therapyType, resolvedSedeId])

  const selectedProfessional = useMemo(
    () => professionals.find((professional) => professional.id === selectedProfessionalId) ?? null,
    [professionals, selectedProfessionalId],
  )

  const assignedMonths = useMemo(
    () => [...new Set(assignedSessions.map((session) => session.date.slice(0, 7)))],
    [assignedSessions],
  )

  const canContinue = assignedSessions.length > 0 && selectedProfessional !== null

  const assignTherapies = async () => {
    setErrorMessage('')
    setAssignedSessions([])

    const sessionsCount = Number(requestedSessions)
    if (!selectedProfessionalId) {
      setErrorMessage('Selecciona un profesional para programar terapias.')
      return
    }
    if (!Number.isInteger(sessionsCount) || sessionsCount <= 0) {
      setErrorMessage('Ingresa una cantidad valida de terapias.')
      return
    }

    const today = new Date()
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    try {
      setIsAssigning(true)
      if (resolvedSedeId == null) {
        setErrorMessage('No se pudo resolver la sede seleccionada.')
        return
      }

      const availableSlots = await advisorAppointmentService.getDoctorAvailabilityRange(
        {
          doctorId: selectedProfessionalId,
          sedeId: resolvedSedeId,
          startDate: todayIso,
        },
      )

      if (availableSlots.length < sessionsCount) {
        setErrorMessage(
          `Solo hay ${availableSlots.length} horarios disponibles para esta selección.`,
        )
        return
      }

      if (!selectedProfessional) {
        setErrorMessage('No se encontró el profesional seleccionado.')
        return
      }

      const sessions = availableSlots.slice(0, sessionsCount).map((slot, index) => ({
        sessionNumber: index + 1,
        professionalId: selectedProfessional.id,
        professionalName: selectedProfessional.fullName,
        date: slot.date,
        time: slot.time.slice(0, 5),
      }))
      setAssignedSessions(sessions)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible asignar terapias en este momento.',
      )
    } finally {
      setIsAssigning(false)
    }
  }

  return (
    <section className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
        Disponibilidad de Terapias
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Selecciona profesional y cantidad de terapias para generar la programación.
      </p>

      <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-3">
        <p>
          <span className="font-semibold text-slate-900">Paciente: </span>
          {formContext.patientData.fullName}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Tipo de terapia: </span>
          {formContext.therapyType}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Sede: </span>
          {formContext.venue}
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Profesional *</span>
          <select
            value={selectedProfessionalId}
            onChange={(event) => setSelectedProfessionalId(event.target.value)}
          disabled={
            isLoadingProfessionals || professionals.length === 0 || resolvedSedeId == null
          }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2 disabled:bg-slate-100"
          >
            <option value="">
              {isLoadingProfessionals
                ? 'Cargando profesionales...'
                : 'Seleccionar profesional'}
            </option>
            {professionals.map((professional) => (
              <option key={professional.id} value={professional.id}>
                {professional.fullName}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">
            Cantidad de terapias *
          </span>
          <input
            type="number"
            min={1}
            max={20}
            value={requestedSessions}
            onChange={(event) => setRequestedSessions(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
          />
        </label>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => void assignTherapies()}
          disabled={isAssigning || isLoadingProfessionals}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {isAssigning ? 'Asignando terapias...' : 'Asignar terapias'}
        </button>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errorMessage}
        </p>
      ) : null}

      {assignedSessions.length > 0 ? (
        <section className="mt-8 space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Calendario de terapias programadas
          </h2>

          <div className="grid gap-4 xl:grid-cols-2">
            {assignedMonths.map((month) => {
              const monthSessions = assignedSessions.filter((session) =>
                session.date.startsWith(month),
              )
              const calendarDays = buildMonthCalendar(month, monthSessions)

              return (
                <article
                  key={month}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <h3 className="text-sm font-semibold text-slate-900">{month}</h3>
                  <div className="mt-3 grid grid-cols-7 gap-2 text-center text-xs font-medium uppercase text-slate-500">
                    <span>Lun</span>
                    <span>Mar</span>
                    <span>Mie</span>
                    <span>Jue</span>
                    <span>Vie</span>
                    <span>Sab</span>
                    <span>Dom</span>
                  </div>
                  <div className="mt-2 grid grid-cols-7 gap-2">
                    {calendarDays.map((day) => (
                      <div
                        key={day.key}
                        className={`rounded-lg py-2 text-center text-sm ${
                          day.day === null
                            ? ''
                            : day.isProgrammed
                              ? 'bg-brand-500 font-semibold text-white'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {day.day ?? ''}
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Detalle de sesiones programadas
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {assignedSessions.map((session) => (
                <li
                  key={`${session.sessionNumber}-${session.date}-${session.time}`}
                  className="rounded-lg bg-slate-50 px-3 py-2"
                >
                  Sesion {session.sessionNumber}: {session.professionalName} -{' '}
                  {session.date} - {session.time}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Aun no hay terapias programadas. Selecciona profesional y cantidad para
          generar la agenda.
        </div>
      )}

      <div className="mt-8 border-t border-slate-200 pt-6">
        <button
          type="button"
          disabled={!canContinue}
          onClick={() => {
            if (!selectedProfessional) {
              return
            }
            onContinue({
              professionalId: selectedProfessional.id,
              professionalName: selectedProfessional.fullName,
              requestedSessions: Number(requestedSessions),
              sessions: assignedSessions,
            })
          }}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          Continuar a confirmacion
        </button>
      </div>
    </section>
  )
}
