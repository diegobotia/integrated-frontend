import { useEffect, useMemo, useState } from 'react'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import {
  mapDateToWeekDay,
  mapVenueLabelToSedeId,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type { AdvisorDoctorOption } from '@/features/appointments/types/advisor-appointment.model'
import type { AdvisorDoctorAvailabilitySlot } from '@/features/appointments/types/advisor-appointment.model'
import type {
  CustomAppointmentAvailabilitySelection,
  CustomAppointmentContext,
} from '@/features/appointments/types/custom-appointment'

interface CustomAppointmentAvailabilityProps {
  context: CustomAppointmentContext
  onBack: () => void
  onConfirm: (selection: CustomAppointmentAvailabilitySelection) => void
}

function normalizeSpecialty(value: string | null | undefined): string {
  const safeValue = typeof value === 'string' ? value : ''
  return safeValue
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function doctorMatchesSpecialty(
  doctorSpecialties: Array<string | null | undefined>,
  selectedSpecialty: string,
): boolean {
  const normalizedSelectedSpecialty = normalizeSpecialty(selectedSpecialty)
  if (!normalizedSelectedSpecialty) {
    return true
  }

  return doctorSpecialties.some((specialty) => {
    const normalizedDoctorSpecialty = normalizeSpecialty(specialty)
    return (
      normalizedDoctorSpecialty === normalizedSelectedSpecialty ||
      normalizedDoctorSpecialty.includes(normalizedSelectedSpecialty) ||
      normalizedSelectedSpecialty.includes(normalizedDoctorSpecialty)
    )
  })
}

function scheduleMatchesSpecialty(
  scheduleSpecialty: string | null | undefined,
  selectedSpecialty: string,
): boolean {
  const normalizedSelectedSpecialty = normalizeSpecialty(selectedSpecialty)
  if (!normalizedSelectedSpecialty) {
    return true
  }
  const normalizedScheduleSpecialty = normalizeSpecialty(scheduleSpecialty)
  return (
    normalizedScheduleSpecialty === normalizedSelectedSpecialty ||
    normalizedScheduleSpecialty.includes(normalizedSelectedSpecialty) ||
    normalizedSelectedSpecialty.includes(normalizedScheduleSpecialty)
  )
}

function normalizeDoctorOptions(
  doctors: AdvisorDoctorOption[],
): Array<{ id: string; fullName: string }> {
  const uniqueDoctors = new Map<string, { id: string; fullName: string }>()
  for (const doctor of doctors) {
    const id = (typeof doctor.id === 'string' ? doctor.id : '').trim()
    if (!id) {
      continue
    }
    if (!uniqueDoctors.has(id)) {
      uniqueDoctors.set(id, {
        id,
        fullName:
          (typeof doctor.fullName === 'string' ? doctor.fullName : '').trim() ||
          'Medico sin nombre',
      })
    }
  }
  return [...uniqueDoctors.values()]
}

export function CustomAppointmentAvailability({
  context,
  onBack,
  onConfirm,
}: CustomAppointmentAvailabilityProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])
  const [doctorId, setDoctorId] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [time, setTime] = useState('')
  const [doctorOptions, setDoctorOptions] = useState<
    Array<{ id: string; fullName: string }>
  >([])
  const [availabilitySlots, setAvailabilitySlots] = useState<
    AdvisorDoctorAvailabilitySlot[]
  >([])
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false)
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false)
  const [isResolvingSchedule, setIsResolvingSchedule] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const resolvedSedeId = useMemo(
    () => mapVenueLabelToSedeId(context.venue),
    [context.venue],
  )

  const availableDates = useMemo(
    () =>
      [...new Set(availabilitySlots.map((slot) => slot.date))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [availabilitySlots],
  )

  const availableMonths = useMemo(
    () => [...new Set(availableDates.map((date) => date.slice(0, 7)))],
    [availableDates],
  )

  const nearestAvailableDate = useMemo(() => {
    if (availableDates.length === 0) {
      return null
    }
    const today = new Date()
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    return availableDates.find((date) => date >= todayIso) ?? availableDates[0] ?? null
  }, [availableDates])

  const availableSlots = useMemo(() => {
    if (!selectedDate) {
      return []
    }
    return availabilitySlots
      .filter((slot) => slot.date === selectedDate)
      .map((slot) => slot.time.slice(0, 5))
      .sort((a, b) => a.localeCompare(b))
  }, [availabilitySlots, selectedDate])

  useEffect(() => {
    let mounted = true

    const loadDoctors = async () => {
      if (resolvedSedeId == null) {
        setDoctorOptions([])
        setErrorMessage('La sede seleccionada no es válida para consultar disponibilidad.')
        return
      }

      setIsLoadingDoctors(true)
      setErrorMessage('')
      try {
        let doctorsForSelection = await advisorAppointmentService.listAvailableDoctors({
          specialty: context.specialty,
          sedeId: resolvedSedeId,
        })

        // If backend does not match specialty exactly, fallback to sede-only list.
        if (doctorsForSelection.length === 0) {
          doctorsForSelection = await advisorAppointmentService.listAvailableDoctors({
            sedeId: resolvedSedeId,
          })
        }

        if (!mounted) {
          return
        }

        if (context.specialty.trim()) {
          const specialtyMatches = doctorsForSelection.filter((doctor) => {
            const specialties = doctor.specialties ?? []
            // Keep doctors without explicit specialty metadata to avoid hiding valid options.
            if (specialties.length === 0) {
              return true
            }
            return doctorMatchesSpecialty(specialties, context.specialty)
          })
          doctorsForSelection =
            specialtyMatches.length > 0 ? specialtyMatches : doctorsForSelection
        }

        const normalizedDoctors = normalizeDoctorOptions(doctorsForSelection)
        setDoctorOptions(normalizedDoctors)
        setDoctorId((currentDoctorId) =>
          normalizedDoctors.some((doctor) => doctor.id === currentDoctorId)
            ? currentDoctorId
            : '',
        )
      } catch (error) {
        try {
          const unfilteredDoctors = await advisorAppointmentService.listAvailableDoctors({
            sedeId: resolvedSedeId,
          })
          if (!mounted) {
            return
          }
          const normalizedDoctors = normalizeDoctorOptions(unfilteredDoctors)
          setDoctorOptions(normalizedDoctors)
          setDoctorId((currentDoctorId) =>
            normalizedDoctors.some((doctor) => doctor.id === currentDoctorId)
              ? currentDoctorId
              : '',
          )
          if (normalizedDoctors.length === 0) {
            setErrorMessage('No hay medicos disponibles para la sede seleccionada.')
          } else {
            setErrorMessage(
              'No se pudo aplicar el filtro por especialidad. Mostrando medicos de la sede.',
            )
          }
        } catch (fallbackError) {
          if (!mounted) {
            return
          }
          setDoctorOptions([])
          setErrorMessage(
            fallbackError instanceof Error
              ? fallbackError.message
              : 'No fue posible cargar médicos disponibles.',
          )
        }
      } finally {
        if (mounted) {
          setIsLoadingDoctors(false)
        }
      }
    }

    void loadDoctors()

    return () => {
      mounted = false
    }
  }, [advisorAppointmentService, context.specialty, resolvedSedeId])

  useEffect(() => {
    if (!doctorId) {
      setSelectedMonth('')
      setSelectedDate('')
      setTime('')
      setAvailabilitySlots([])
      return
    }

    let mounted = true

    const loadAvailability = async () => {
      if (resolvedSedeId == null) {
        setAvailabilitySlots([])
        setErrorMessage('No se pudo resolver la sede para consultar horarios.')
        return
      }

      setIsLoadingAvailability(true)
      setErrorMessage('')
      setSelectedMonth('')
      setSelectedDate('')
      setTime('')
      try {
        const slots = await advisorAppointmentService.getDoctorAvailabilityRange({
          doctorId,
          sedeId: resolvedSedeId,
          startDate: new Date().toISOString().slice(0, 10),
        })
        if (!mounted) {
          return
        }
        setAvailabilitySlots(slots)
      } catch (error) {
        if (!mounted) {
          return
        }
        setAvailabilitySlots([])
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No fue posible cargar disponibilidad del médico seleccionado.',
        )
      } finally {
        if (mounted) {
          setIsLoadingAvailability(false)
        }
      }
    }

    void loadAvailability()

    return () => {
      mounted = false
    }
  }, [advisorAppointmentService, doctorId, resolvedSedeId])

  useEffect(() => {
    if (!doctorId || !nearestAvailableDate) {
      return
    }
    setSelectedMonth(nearestAvailableDate.slice(0, 7))
    setSelectedDate(nearestAvailableDate)
  }, [doctorId, nearestAvailableDate])

  const calendarDays = useMemo(() => {
    if (!selectedMonth) {
      return []
    }

    const [year, month] = selectedMonth.split('-').map(Number)
    if (!year || !month) {
      return []
    }

    const daysInMonth = new Date(year, month, 0).getDate()
    const firstDayDate = new Date(year, month - 1, 1)
    const firstDayWeekIndex = (firstDayDate.getDay() + 6) % 7

    const leadingEmptyDays = Array.from(
      { length: firstDayWeekIndex },
      (_, index) => ({
        key: `empty-${index}`,
        day: '',
        isoDate: '',
        isAvailable: false,
        isPlaceholder: true,
      }),
    )

    const monthRealDays = Array.from({ length: daysInMonth }, (_, index) => {
      const day = String(index + 1).padStart(2, '0')
      const isoDate = `${selectedMonth}-${day}`
      return {
        key: isoDate,
        day: index + 1,
        isoDate,
        isAvailable: availableDates.includes(isoDate),
        isPlaceholder: false,
      }
    })

    return [...leadingEmptyDays, ...monthRealDays]
  }, [availableDates, selectedMonth])

  const canContinue = Boolean(doctorId && selectedDate && time && !isResolvingSchedule)
  const selectedDoctor = useMemo(
    () => doctorOptions.find((doctor) => doctor.id === doctorId) ?? null,
    [doctorId, doctorOptions],
  )

  const formattedNearestDate = useMemo(() => {
    if (!nearestAvailableDate) {
      return ''
    }

    const dateValue = new Date(`${nearestAvailableDate}T00:00:00`)
    return new Intl.DateTimeFormat('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateValue)
  }, [nearestAvailableDate])

  return (
    <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-6 border-b border-slate-200 bg-white px-6 py-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Regresar al formulario
        </button>
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">
        Disponibilidad para la cita
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Selecciona doctor, dia y hora para continuar con el agendamiento.
      </p>

      <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-3">
        <p>
          <span className="font-semibold text-slate-900">Paciente: </span>
          {context.patientFullName || 'No especificado'}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Especialidad: </span>
          {context.specialty || 'No seleccionada'}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Sede: </span>
          {context.venue || 'No seleccionada'}
        </p>
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {errorMessage}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Doctor *</span>
          <select
            value={doctorId}
            onChange={(event) => {
              setErrorMessage('')
              setDoctorId(event.target.value.trim())
            }}
            disabled={isLoadingDoctors || resolvedSedeId == null}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2 disabled:bg-slate-100"
          >
            <option value="">
              {isLoadingDoctors ? 'Cargando médicos...' : 'Seleccionar doctor'}
            </option>
            {doctorOptions.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">
            Mes con horario disponible
          </span>
          <select
            value={selectedMonth}
            onChange={(event) => {
              setSelectedMonth(event.target.value)
              setSelectedDate('')
              setTime('')
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
            disabled={!doctorId || availableMonths.length === 0}
          >
            <option value="">Seleccionar mes</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </label>
      </div>

      {nearestAvailableDate ? (
        <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <p>
            Fecha sugerida mas proxima: <span className="font-semibold">{formattedNearestDate}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedMonth(nearestAvailableDate.slice(0, 7))
              setSelectedDate(nearestAvailableDate)
              setTime('')
            }}
            className="mt-3 rounded-lg border border-brand-300 px-3 py-1.5 font-medium transition hover:bg-brand-100"
          >
            Usar fecha sugerida
          </button>
        </div>
      ) : null}

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Selecciona el dia *</h2>
        {!doctorId ? (
          <p className="text-sm text-slate-600">
            Primero selecciona el doctor para ver su calendario de disponibilidad.
          </p>
        ) : isLoadingAvailability ? (
          <p className="text-sm text-slate-600">Cargando calendario disponible...</p>
        ) : !selectedMonth ? (
          <p className="text-sm text-slate-600">
            Selecciona un mes para habilitar los dias disponibles.
          </p>
        ) : calendarDays.length === 0 ? (
          <p className="text-sm text-amber-700">
            No hay disponibilidad en el mes seleccionado.
          </p>
        ) : (
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 grid grid-cols-7 gap-2 text-center text-xs font-medium uppercase text-slate-500">
              <span>Lun</span>
              <span>Mar</span>
              <span>Mie</span>
              <span>Jue</span>
              <span>Vie</span>
              <span>Sab</span>
              <span>Dom</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day) => {
                if (day.isPlaceholder) {
                  return <div key={day.key} className="h-10" />
                }

                const isSelected = day.isoDate === selectedDate
                return (
                  <button
                    key={day.key}
                    type="button"
                    disabled={!day.isAvailable}
                    onClick={() => {
                      setSelectedDate(day.isoDate)
                      setTime('')
                    }}
                    className={`rounded-lg border py-2 text-sm transition ${
                      isSelected
                        ? 'border-brand-600 bg-brand-500 text-white'
                        : day.isAvailable
                          ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {day.day}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Hora disponible *</h2>
        {!doctorId || !selectedDate ? (
          <p className="text-sm text-slate-600">
            Primero selecciona doctor y dia para consultar horas disponibles.
          </p>
        ) : isLoadingAvailability ? (
          <p className="text-sm text-slate-600">Cargando horarios disponibles...</p>
        ) : availableSlots.length === 0 ? (
          <p className="text-sm text-amber-700">
            No hay horarios disponibles para la selección actual.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {availableSlots.map((slot) => {
              const isSelected = slot === time
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    isSelected
                      ? 'border-brand-600 bg-brand-500 text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {slot}
                </button>
              )
            })}
          </div>
        )}
      </section>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <button
          type="button"
          onClick={async () => {
            if (!doctorId) {
              setErrorMessage('Selecciona un medico para continuar.')
              return
            }
            if (!selectedDate) {
              setErrorMessage('Selecciona una fecha disponible para continuar.')
              return
            }
            if (!time) {
              setErrorMessage('Selecciona una hora disponible para continuar.')
              return
            }
            if (isResolvingSchedule) {
              return
            }

            if (resolvedSedeId == null) {
              setErrorMessage('No se pudo resolver la sede para crear la cita.')
              return
            }

            try {
              setIsResolvingSchedule(true)
              setErrorMessage('')
              const selectedWeekDay = mapDateToWeekDay(selectedDate)
              let resolvedScheduleId = ''

              try {
                const schedule = await advisorAppointmentService.getDoctorScheduleByDay({
                  doctorId,
                  sedeId: resolvedSedeId,
                  dayOfWeek: selectedWeekDay,
                })
                resolvedScheduleId = schedule.id
              } catch {
                // Fallback: some backends fail on "by day" lookup even when templates exist.
                const templates = await advisorAppointmentService.listDoctorScheduleTemplates({
                  doctorId,
                  sedeId: resolvedSedeId,
                })
                const matchedTemplate = templates.find(
                  (template) =>
                    template.active &&
                    template.dayOfWeek === selectedWeekDay &&
                    scheduleMatchesSpecialty(template.specialty, context.specialty),
                )
                if (!matchedTemplate) {
                  throw new Error(
                    'No fue posible validar la agenda del medico para la fecha seleccionada.',
                  )
                }
                resolvedScheduleId = matchedTemplate.id
              }

              onConfirm({
                doctorId,
                doctorName: selectedDoctor?.fullName || 'Medico seleccionado',
                scheduleId: resolvedScheduleId,
                date: selectedDate,
                time,
              })
            } catch (error) {
              setErrorMessage(
                error instanceof Error
                  ? error.message
                  : 'No fue posible validar la agenda del médico seleccionado.',
              )
            } finally {
              setIsResolvingSchedule(false)
            }
          }}
          disabled={!canContinue}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {isResolvingSchedule ? 'Validando agenda...' : 'Confirmar disponibilidad'}
        </button>
        {errorMessage ? (
          <p className="mt-3 text-sm text-amber-700">{errorMessage}</p>
        ) : null}
      </div>
    </section>
  )
}
