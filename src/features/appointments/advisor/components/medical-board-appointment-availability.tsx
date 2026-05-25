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
  const [secondaryDoctorId, setSecondaryDoctorId] = useState('')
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

  useEffect(() => {
    if (!primaryDoctorId || !secondaryDoctorId || primaryDoctorId === secondaryDoctorId) {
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
        const [primarySlots, secondarySlots] = await Promise.all([
          advisorAppointmentService.getDoctorAvailabilityRange({
            doctorId: primaryDoctorId,
            sedeId: resolvedSedeId,
            startDate: new Date().toISOString().slice(0, 10),
          }),
          advisorAppointmentService.getDoctorAvailabilityRange({
            doctorId: secondaryDoctorId,
            sedeId: resolvedSedeId,
            startDate: new Date().toISOString().slice(0, 10),
          }),
        ])

        if (!mounted) {
          return
        }

        const secondaryKeys = new Set(secondarySlots.map(toSlotKey))
        const intersection = primarySlots
          .filter((slot) => secondaryKeys.has(toSlotKey(slot)))
          .sort((a, b) =>
            `${a.date}|${a.time}`.localeCompare(`${b.date}|${b.time}`),
          )
        setSharedSlots(intersection)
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
  }, [advisorAppointmentService, primaryDoctorId, resolvedSedeId, secondaryDoctorId])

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
  const secondaryDoctor = useMemo(
    () => doctorOptions.find((doctor) => doctor.id === secondaryDoctorId) ?? null,
    [doctorOptions, secondaryDoctorId],
  )

  const canContinue = Boolean(
    primaryDoctor &&
      secondaryDoctor &&
      primaryDoctor.id !== secondaryDoctor.id &&
      selectedDate &&
      selectedTime &&
      !isResolvingSchedule,
  )
  const hasNoSharedAvailability =
    Boolean(primaryDoctorId && secondaryDoctorId) &&
    primaryDoctorId !== secondaryDoctorId &&
    !isLoadingSharedSlots &&
    sharedSlots.length === 0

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
        Selecciona dos especialistas y un horario donde ambos tengan disponibilidad.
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

      <div className="mt-6 grid gap-4 md:grid-cols-2">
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

        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Segundo especialista *</span>
          <select
            value={secondaryDoctorId}
            onChange={(event) => {
              setSecondaryDoctorId(event.target.value)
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

      {primaryDoctorId && secondaryDoctorId && primaryDoctorId === secondaryDoctorId ? (
        <p className="mt-3 text-sm text-amber-700">
          Selecciona dos especialistas diferentes para continuar.
        </p>
      ) : null}

      {isLoadingSharedSlots ? (
        <p className="mt-4 text-sm text-slate-600">Buscando horarios compartidos...</p>
      ) : null}

      {hasNoSharedAvailability ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No se encontraron coincidencias de horarios entre los especialistas seleccionados.
          Intenta con otra combinación de médicos.
        </p>
      ) : null}

      {nearestAvailableDate ? (
        <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">
          <p>
            Fecha sugerida mas próxima para ambos especialistas:{' '}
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
        {!primaryDoctor || !secondaryDoctor ? (
          <p className="text-sm text-slate-600">
            Selecciona ambos especialistas para ver los días compartidos.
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
            Selecciona un día para ver horarios disponibles para ambos especialistas.
          </p>
        ) : availableTimes.length === 0 ? (
          <p className="text-sm text-amber-700">
            No hay horarios compartidos para el día seleccionado.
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
            if (!canContinue || !primaryDoctor || !secondaryDoctor || resolvedSedeId == null) {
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
                secondaryDoctorId: secondaryDoctor.id,
                secondaryDoctorName: secondaryDoctor.fullName,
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
          {isResolvingSchedule ? 'Validando agenda...' : 'Continuar a confirmación'}
        </button>
      </div>
    </section>
  )
}
