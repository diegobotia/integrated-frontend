import { useEffect, useMemo, useState } from 'react'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import { mapVenueLabelToSedeId } from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type { AdvisorDoctorAvailabilitySlot } from '@/features/appointments/types/advisor-appointment.model'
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
  isoDate: string | null
  hasAvailability: boolean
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

function buildCalendarGrid(
  month: string,
  availableDates: Set<string>,
): CalendarDay[] {
  const [year, monthNumber] = month.split('-').map(Number)
  const daysInMonth = new Date(year, monthNumber, 0).getDate()
  const firstDayDate = new Date(year, monthNumber - 1, 1)
  const firstDayWeekIndex = (firstDayDate.getDay() + 6) % 7

  const placeholders: CalendarDay[] = Array.from(
    { length: firstDayWeekIndex },
    (_, index) => ({
      key: `placeholder-${month}-${index}`,
      day: null,
      isoDate: null,
      hasAvailability: false,
    }),
  )

  const days: CalendarDay[] = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1
    const dayToken = String(day).padStart(2, '0')
    const isoDate = `${month}-${dayToken}`
    return {
      key: isoDate,
      day,
      isoDate,
      hasAvailability: availableDates.has(isoDate),
    }
  })

  return [...placeholders, ...days]
}

function toTodayIso(): string {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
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
  const [isLoadingProfessionals, setIsLoadingProfessionals] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [dateFrom, setDateFrom] = useState(toTodayIso())
  const [dateTo, setDateTo] = useState('')
  const [availableSlots, setAvailableSlots] = useState<AdvisorDoctorAvailabilitySlot[]>([])
  const [selectedSlotKeys, setSelectedSlotKeys] = useState<Set<string>>(new Set())
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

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
    () =>
      professionals.find(
        (professional) => professional.id === selectedProfessionalId,
      ) ?? null,
    [professionals, selectedProfessionalId],
  )

  const slotsByDate = useMemo(() => {
    const map = new Map<string, AdvisorDoctorAvailabilitySlot[]>()
    for (const slot of availableSlots) {
      const existing = map.get(slot.date) ?? []
      existing.push(slot)
      map.set(slot.date, existing)
    }
    return map
  }, [availableSlots])

  const availableDates = useMemo(() => {
    return new Set(availableSlots.map((s) => s.date))
  }, [availableSlots])

  const monthsWithSlots = useMemo(() => {
    const months = new Set<string>()
    for (const slot of availableSlots) {
      months.add(slot.date.slice(0, 7))
    }
    return [...months].sort()
  }, [availableSlots])

  const selectedSlots = useMemo(() => {
    return availableSlots.filter((s) => selectedSlotKeys.has(`${s.date}-${s.time}`))
  }, [availableSlots, selectedSlotKeys])

  const canContinue =
    selectedSlots.length === Number(requestedSessions) &&
    Number(requestedSessions) > 0

  const sessionsCount = Number(requestedSessions)

  const toggleSlot = (slot: AdvisorDoctorAvailabilitySlot) => {
    const key = `${slot.date}-${slot.time}`
    const next = new Set(selectedSlotKeys)
    if (next.has(key)) {
      next.delete(key)
    } else {
      if (next.size >= sessionsCount) return
      next.add(key)
    }
    setSelectedSlotKeys(next)
  }

  const loadAvailability = async () => {
    if (!selectedProfessionalId) {
      setErrorMessage('Selecciona un profesional primero.')
      return
    }
    if (!dateFrom) {
      setErrorMessage('Selecciona una fecha de inicio.')
      return
    }
    if (!dateTo) {
      setErrorMessage('Selecciona una fecha de fin.')
      return
    }
    if (dateTo < dateFrom) {
      setErrorMessage('La fecha de fin debe ser posterior a la fecha de inicio.')
      return
    }
    if (!resolvedSedeId) {
      setErrorMessage('No se pudo resolver la sede.')
      return
    }

    setErrorMessage('')
    setAvailableSlots([])
    setSelectedSlotKeys(new Set())
    setSelectedDate(null)
    setHasSearched(false)

    try {
      setIsLoadingAvailability(true)
      const slots = await advisorAppointmentService.getDoctorAvailabilityRange({
        doctorId: selectedProfessionalId,
        sedeId: resolvedSedeId,
        from: dateFrom,
        to: dateTo,
      })
      setAvailableSlots(slots)
      setHasSearched(true)

      if (slots.length === 0) {
        setErrorMessage(
          'No hay horarios disponibles en el rango de fechas seleccionado.',
        )
      } else if (slots.length < sessionsCount) {
        setErrorMessage(
          `Solo hay ${slots.length} horarios disponibles en el rango seleccionado. Se necesitan ${sessionsCount}.`,
        )
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible consultar la disponibilidad.',
      )
    } finally {
      setIsLoadingAvailability(false)
    }
  }

  const handleContinue = () => {
    if (!selectedProfessional) return

    const sessions: TherapyProgrammedSession[] = selectedSlots.map((slot, index) => ({
      sessionNumber: index + 1,
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.fullName,
      date: slot.date,
      time: slot.time.slice(0, 5),
    }))

    onContinue({
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.fullName,
      requestedSessions: sessionsCount,
      sessions,
    })
  }

  const daySlots = selectedDate ? slotsByDate.get(selectedDate) ?? [] : []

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
        Selecciona profesional, rango de fechas y horarios para programar las
        terapias.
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
            onChange={(event) => {
              setSelectedProfessionalId(event.target.value)
              setAvailableSlots([])
              setSelectedSlotKeys(new Set())
              setHasSearched(false)
              setSelectedDate(null)
            }}
            disabled={
              isLoadingProfessionals ||
              professionals.length === 0 ||
              resolvedSedeId == null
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
            onChange={(event) => {
              setRequestedSessions(event.target.value)
              setSelectedSlotKeys(new Set())
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
          />
        </label>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">
            Fecha desde *
          </span>
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
          />
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">
            Fecha hasta *
          </span>
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
          />
        </label>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => void loadAvailability()}
          disabled={isLoadingAvailability || isLoadingProfessionals}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {isLoadingAvailability
            ? 'Buscando disponibilidad...'
            : 'Buscar disponibilidad'}
        </button>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errorMessage}
        </p>
      ) : null}

      {hasSearched && availableSlots.length > 0 ? (
        <section className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Calendario de disponibilidad
            </h2>
            <span className="text-sm text-slate-600">
              Seleccionados: {selectedSlots.length} de {sessionsCount}
            </span>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {monthsWithSlots.map((month) => {
              const calendarDays = buildCalendarGrid(month, availableDates)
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
                    {calendarDays.map((day) => {
                      const isSelectedDate =
                        day.isoDate != null && selectedDate === day.isoDate
                      const hasSelectedSlots =
                        day.isoDate != null &&
                        selectedSlots.some((s) => s.date === day.isoDate)
                      return (
                        <button
                          key={day.key}
                          type="button"
                          disabled={!day.hasAvailability}
                          onClick={() =>
                            setSelectedDate(
                              selectedDate === day.isoDate ? null : day.isoDate,
                            )
                          }
                          className={`rounded-lg py-2 text-center text-sm transition ${
                            day.day === null
                              ? ''
                              : isSelectedDate
                                ? 'bg-brand-600 text-white ring-2 ring-brand-300'
                                : hasSelectedSlots
                                  ? 'bg-brand-500 font-semibold text-white'
                                  : day.hasAvailability
                                    ? 'cursor-pointer bg-sky-50 text-sky-700 hover:bg-sky-100'
                                    : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {day.day ?? ''}
                        </button>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>

          {selectedDate && daySlots.length > 0 ? (
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Horarios disponibles - {selectedDate}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {daySlots.map((slot) => {
                  const key = `${slot.date}-${slot.time}`
                  const isSelected = selectedSlotKeys.has(key)
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      disabled={
                        !isSelected && selectedSlots.length >= sessionsCount
                      }
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                        isSelected
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {slot.time.slice(0, 5)}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {selectedDate && daySlots.length === 0 ? (
            <p className="text-sm text-slate-500">
              No hay horarios disponibles para {selectedDate}.
            </p>
          ) : null}

          {selectedSlots.length > 0 ? (
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Detalle de sesiones programadas
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {selectedSlots.map((slot, index) => (
                  <li
                    key={`${slot.date}-${slot.time}`}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span>
                      Sesion {index + 1}: {selectedProfessional?.fullName} -{' '}
                      {slot.date} - {slot.time.slice(0, 5)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSlot(slot)}
                      className="ml-2 rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {hasSearched && availableSlots.length === 0 && !errorMessage ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No hay horarios disponibles en el rango seleccionado. Ajusta las fechas e
          intenta de nuevo.
        </div>
      ) : null}

      <div className="mt-8 border-t border-slate-200 pt-6">
        <button
          type="button"
          disabled={!canContinue}
          onClick={handleContinue}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {selectedSlots.length === 0
            ? 'Selecciona horarios para continuar'
            : `Continuar a confirmacion (${selectedSlots.length} de ${sessionsCount})`}
        </button>
      </div>
    </section>
  )
}
