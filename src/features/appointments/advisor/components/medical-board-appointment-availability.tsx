import { useEffect, useMemo, useState } from 'react'
import { getAdvisorAppointmentService } from '@/features/appointments/services/factories/advisor-appointment-service.factory'
import {
  mapDateToWeekDay,
  mapVenueLabelToSedeId,
} from '@/features/appointments/services/mappers/advisor-appointment.mappers'
import type { AdvisorDoctorAvailabilitySlot } from '@/features/appointments/types/advisor-appointment.model'
import type {
  MedicalBoardAppointmentAvailabilityContext,
  MedicalBoardAppointmentFormContext,
} from '@/features/appointments/types/medical-board-appointment'

interface MedicalBoardAppointmentAvailabilityProps {
  formContext: MedicalBoardAppointmentFormContext
  onBack: () => void
  onContinue: (context: MedicalBoardAppointmentAvailabilityContext) => void
}

const MAX_ADDITIONAL_DOCTORS = 3

function toSlotKey(slot: { date: string; time: string }): string {
  return `${slot.date}|${slot.time.slice(0, 5)}`
}

export function MedicalBoardAppointmentAvailability({
  formContext,
  onBack,
  onContinue,
}: MedicalBoardAppointmentAvailabilityProps) {
  const advisorAppointmentService = useMemo(() => getAdvisorAppointmentService(), [])
  const [doctorOptions, setDoctorOptions] = useState<Array<{ id: string; fullName: string }>>(
    [],
  )
  const [primaryDoctorId, setPrimaryDoctorId] = useState('')
  const [additionalDoctorIds, setAdditionalDoctorIds] = useState<string[]>([''])
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [sharedSlots, setSharedSlots] = useState<AdvisorDoctorAvailabilitySlot[]>([])
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false)
  const [isLoadingSharedSlots, setIsLoadingSharedSlots] = useState(false)
  const [isResolvingSchedule, setIsResolvingSchedule] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const resolvedSedeId = useMemo(
    () => mapVenueLabelToSedeId(formContext.venue),
    [formContext.venue],
  )

  useEffect(() => {
    let mounted = true

    const loadDoctors = async () => {
      if (resolvedSedeId == null) {
        setErrorMessage('No se pudo resolver la sede seleccionada.')
        setDoctorOptions([])
        return
      }

      setErrorMessage('')
      setIsLoadingDoctors(true)
      try {
        const doctors = await advisorAppointmentService.listAvailableDoctors({
          sedeId: resolvedSedeId,
        })
        if (!mounted) {
          return
        }
        const uniqueDoctors = new Map<string, { id: string; fullName: string }>()
        for (const doctor of doctors) {
          const id = doctor.id.trim()
          if (!id) {
            continue
          }
          if (!uniqueDoctors.has(id)) {
            uniqueDoctors.set(id, {
              id,
              fullName: doctor.fullName.trim(),
            })
          }
        }

        setDoctorOptions([...uniqueDoctors.values()])
      } catch (error) {
        if (!mounted) {
          return
        }
        setDoctorOptions([])
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No fue posible cargar especialistas disponibles.',
        )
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
  }, [advisorAppointmentService, resolvedSedeId])

  const resolvedAdditionalIds = useMemo(
    () => additionalDoctorIds.filter((id) => id.trim() !== ''),
    [additionalDoctorIds],
  )

  const allDoctorIds = useMemo(
    () => [primaryDoctorId, ...resolvedAdditionalIds].filter((id) => id),
    [primaryDoctorId, resolvedAdditionalIds],
  )

  const uniqueDoctorCount = useMemo(
    () => new Set(allDoctorIds).size,
    [allDoctorIds],
  )

  const allDifferent = allDoctorIds.length === uniqueDoctorCount

  useEffect(() => {
    if (!primaryDoctorId || resolvedAdditionalIds.length === 0 || !allDifferent) {
      setSharedSlots([])
      setSelectedMonth('')
      setSelectedDate('')
      setSelectedTime('')
      return
    }

    let mounted = true

    const loadSharedSlots = async () => {
      if (resolvedSedeId == null) {
        setErrorMessage('No se pudo resolver la sede para consultar disponibilidad.')
        return
      }

      setErrorMessage('')
      setIsLoadingSharedSlots(true)
      setSelectedMonth('')
      setSelectedDate('')
      setSelectedTime('')
      try {
        const results = await Promise.all(
          allDoctorIds.map((doctorId) =>
            advisorAppointmentService.getDoctorAvailabilityRange({
              doctorId,
              sedeId: resolvedSedeId,
              startDate: new Date().toISOString().slice(0, 10),
            }),
          ),
        )

        if (!mounted) {
          return
        }

        if (results.length === 0) {
          setSharedSlots([])
          return
        }

        let intersection = results[0].map((s) => ({ date: s.date, time: s.time }))
        for (let i = 1; i < results.length; i++) {
          const otherKeys = new Set(results[i].map(toSlotKey))
          intersection = intersection.filter((slot) => otherKeys.has(toSlotKey(slot)))
        }

        const fullSlots = results[0].filter((slot) =>
          intersection.some(
            (inter) => inter.date === slot.date && inter.time.slice(0, 5) === slot.time.slice(0, 5),
          ),
        )

        setSharedSlots(fullSlots)
      } catch (error) {
        if (!mounted) {
          return
        }
        setSharedSlots([])
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No fue posible consultar horarios compartidos.',
        )
      } finally {
        if (mounted) {
          setIsLoadingSharedSlots(false)
        }
      }
    }

    void loadSharedSlots()

    return () => {
      mounted = false
    }
  }, [advisorAppointmentService, allDoctorIds, allDifferent, primaryDoctorId, resolvedAdditionalIds, resolvedSedeId])

  const availableDates = useMemo(
    () => [...new Set(sharedSlots.map((slot) => slot.date))],
    [sharedSlots],
  )

  const nearestAvailableDate = useMemo(() => {
    if (availableDates.length === 0) {
      return null
    }
    const today = new Date()
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    return availableDates.find((date) => date >= todayIso) ?? availableDates[0] ?? null
  }, [availableDates])

  useEffect(() => {
    if (!nearestAvailableDate) {
      return
    }
    setSelectedMonth(nearestAvailableDate.slice(0, 7))
    setSelectedDate(nearestAvailableDate)
  }, [nearestAvailableDate])

  const availableTimes = useMemo(() => {
    if (!selectedDate) {
      return []
    }
    return sharedSlots
      .filter((slot) => slot.date === selectedDate)
      .map((slot) => slot.time.slice(0, 5))
      .sort((a, b) => a.localeCompare(b))
  }, [selectedDate, sharedSlots])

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

    const leadingEmptyDays = Array.from({ length: firstDayWeekIndex }, (_, index) => ({
      key: `empty-${index}`,
      day: '',
      isoDate: '',
      isAvailable: false,
      isPlaceholder: true,
    }))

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

  const primaryDoctor = useMemo(
    () => doctorOptions.find((doctor) => doctor.id === primaryDoctorId) ?? null,
    [doctorOptions, primaryDoctorId],
  )

  const additionalDoctors = useMemo(
    () =>
      resolvedAdditionalIds
        .map((id) => doctorOptions.find((d) => d.id === id))
        .filter(Boolean) as Array<{ id: string; fullName: string }>,
    [doctorOptions, resolvedAdditionalIds],
  )

  const canContinue = Boolean(
    primaryDoctor &&
      resolvedAdditionalIds.length > 0 &&
      allDifferent &&
      selectedDate &&
      selectedTime &&
      !isResolvingSchedule,
  )

  const hasNoSharedAvailability =
    allDoctorIds.length >= 2 &&
    allDifferent &&
    !isLoadingSharedSlots &&
    sharedSlots.length === 0

  const handleAddDoctor = () => {
    if (additionalDoctorIds.length < MAX_ADDITIONAL_DOCTORS) {
      setAdditionalDoctorIds((prev) => [...prev, ''])
    }
  }

  const handleRemoveDoctor = (index: number) => {
    setAdditionalDoctorIds((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAdditionalDoctorChange = (index: number, value: string) => {
    setAdditionalDoctorIds((prev) =>
      prev.map((id, i) => (i === index ? value : id)),
    )
  }

  const availableAdditionalSlots = MAX_ADDITIONAL_DOCTORS - additionalDoctorIds.length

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
        Disponibilidad compartida para junta medica
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Selecciona los especialistas (2 a 4) y un horario donde todos tengan disponibilidad.
      </p>

      <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-2">
        <p>
          <span className="font-semibold text-slate-900">Paciente: </span>
          {formContext.patientData.fullName}
        </p>
        <p>
          <span className="font-semibold text-slate-900">Sede: </span>
          {formContext.venue}
        </p>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errorMessage}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Especialista principal *</span>
            <select
              value={primaryDoctorId}
              onChange={(event) => {
                setPrimaryDoctorId(event.target.value)
                setSelectedTime('')
              }}
              disabled={isLoadingDoctors || resolvedSedeId == null}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2 disabled:bg-slate-100"
            >
              <option value="">
                {isLoadingDoctors ? 'Cargando especialistas...' : 'Seleccionar especialista'}
              </option>
              {doctorOptions.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.fullName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              Especialistas adicionales *
            </span>
            {availableAdditionalSlots > 0 ? (
              <button
                type="button"
                onClick={handleAddDoctor}
                className="rounded-lg border border-brand-300 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
              >
                Agregar especialista
              </button>
            ) : null}
          </div>

          {additionalDoctorIds.map((doctorId, index) => (
            <div key={index} className="flex items-center gap-2">
              <select
                value={doctorId}
                onChange={(event) => {
                  handleAdditionalDoctorChange(index, event.target.value)
                  setSelectedTime('')
                }}
                disabled={isLoadingDoctors || resolvedSedeId == null}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2 disabled:bg-slate-100"
              >
                <option value="">
                  {isLoadingDoctors ? 'Cargando especialistas...' : 'Seleccionar especialista'}
                </option>
                {doctorOptions
                  .filter((d) => d.id !== primaryDoctorId && !additionalDoctorIds.some((id, i) => i !== index && id === d.id))
                  .map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.fullName}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  handleRemoveDoctor(index)
                  setSelectedTime('')
                }}
                className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>
      </div>

      {allDoctorIds.length >= 2 && !allDifferent ? (
        <p className="mt-3 text-sm text-amber-700">
          Todos los especialistas deben ser diferentes.
        </p>
      ) : null}

      {isLoadingSharedSlots ? (
        <p className="mt-4 text-sm text-slate-600">Buscando horarios compartidos...</p>
      ) : null}

      {hasNoSharedAvailability ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No se encontraron coincidencias de horarios entre los especialistas seleccionados.
          Intenta con otra combinacion de medicos.
        </p>
      ) : null}

      {nearestAvailableDate && allDifferent && allDoctorIds.length >= 2 ? (
        <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <p>
            Fecha sugerida mas proxima para todos los especialistas:{' '}
            <span className="font-semibold">{nearestAvailableDate}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedMonth(nearestAvailableDate.slice(0, 7))
              setSelectedDate(nearestAvailableDate)
              setSelectedTime('')
            }}
            className="mt-3 rounded-lg border border-brand-300 px-3 py-1.5 font-medium transition hover:bg-brand-100"
          >
            Usar fecha sugerida
          </button>
        </div>
      ) : null}

      <section className="mt-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Dia compartido *</h2>
        {allDoctorIds.length < 2 ? (
          <p className="text-sm text-slate-600">
            Selecciona todos los especialistas para ver los dias compartidos.
          </p>
        ) : !selectedMonth ? (
          <p className="text-sm text-slate-600">
            Selecciona un mes para habilitar los dias compartidos.
          </p>
        ) : calendarDays.length === 0 ? (
          <p className="text-sm text-amber-700">
            No hay disponibilidad conjunta en el mes seleccionado.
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
                      setSelectedTime('')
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
        <h2 className="text-lg font-semibold text-slate-900">Hora compartida *</h2>
        {!selectedDate ? (
          <p className="text-sm text-slate-600">
            Selecciona un dia para ver horarios disponibles para todos los especialistas.
          </p>
        ) : availableTimes.length === 0 ? (
          <p className="text-sm text-amber-700">
            No hay horarios compartidos para el dia seleccionado.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {availableTimes.map((slotTime) => {
              const isSelected = slotTime === selectedTime
              return (
                <button
                  key={slotTime}
                  type="button"
                  onClick={() => setSelectedTime(slotTime)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    isSelected
                      ? 'border-brand-600 bg-brand-500 text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {slotTime}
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
            if (!canContinue || !primaryDoctor || resolvedSedeId == null) {
              return
            }
            try {
              setIsResolvingSchedule(true)
              setErrorMessage('')
              const schedule = await advisorAppointmentService.getDoctorScheduleByDay({
                doctorId: primaryDoctor.id,
                sedeId: resolvedSedeId,
                dayOfWeek: mapDateToWeekDay(selectedDate),
              })

              onContinue({
                primaryDoctorId: primaryDoctor.id,
                primaryDoctorName: primaryDoctor.fullName,
                additionalMedicoIds: resolvedAdditionalIds,
                additionalDoctorNames: additionalDoctors.map((d) => d.fullName),
                scheduleId: schedule.id,
                slot: {
                  date: selectedDate,
                  time: selectedTime,
                },
              })
            } catch (error) {
              setErrorMessage(
                error instanceof Error
                  ? error.message
                  : 'No fue posible validar la agenda del especialista principal.',
              )
            } finally {
              setIsResolvingSchedule(false)
            }
          }}
          disabled={!canContinue}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {isResolvingSchedule ? 'Validando agenda...' : 'Continuar a confirmacion'}
        </button>
      </div>
    </section>
  )
}
