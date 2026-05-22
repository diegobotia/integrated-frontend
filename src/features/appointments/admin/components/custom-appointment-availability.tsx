import { useEffect, useMemo, useState } from 'react'
import {
  getAvailableDoctors,
  getAvailableMonthsByDoctor,
  getAvailableDatesByDoctor,
  getNearestAvailableDate,
  getAvailableTimeSlots,
} from '@/features/appointments/services/adapters/mock/custom-appointment-availability.service'
import type {
  CustomAppointmentAvailabilitySelection,
  CustomAppointmentContext,
} from '@/features/appointments/types/custom-appointment'

interface CustomAppointmentAvailabilityProps {
  context: CustomAppointmentContext
  onBack: () => void
  onConfirm: (selection: CustomAppointmentAvailabilitySelection) => void
}

export function CustomAppointmentAvailability({
  context,
  onBack,
  onConfirm,
}: CustomAppointmentAvailabilityProps) {
  const [doctorId, setDoctorId] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [time, setTime] = useState('')

  const doctorOptions = useMemo(
    () => getAvailableDoctors(context.specialty, context.venue),
    [context.specialty, context.venue],
  )

  const availableMonths = useMemo(
    () => getAvailableMonthsByDoctor(doctorId),
    [doctorId],
  )

  const availableDates = useMemo(
    () => getAvailableDatesByDoctor(doctorId),
    [doctorId],
  )

  const nearestAvailableDate = useMemo(
    () => getNearestAvailableDate(doctorId),
    [doctorId],
  )

  const availableSlots = useMemo(
    () => getAvailableTimeSlots(doctorId, selectedDate),
    [doctorId, selectedDate],
  )

  useEffect(() => {
    if (!doctorId) {
      setSelectedMonth('')
      setSelectedDate('')
      setTime('')
      return
    }

    const nearestDate = getNearestAvailableDate(doctorId)
    if (!nearestDate) {
      setSelectedMonth('')
      setSelectedDate('')
      setTime('')
      return
    }

    setSelectedMonth(nearestDate.slice(0, 7))
    setSelectedDate(nearestDate)
    setTime('')
  }, [doctorId])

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

  const canContinue = Boolean(doctorId && selectedDate && time)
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

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Doctor *</span>
          <select
            value={doctorId}
            onChange={(event) => {
              setDoctorId(event.target.value)
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 transition focus:border-brand-500 focus:ring-2"
          >
            <option value="">Seleccionar doctor</option>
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
          onClick={() => {
            if (!canContinue || !selectedDoctor) {
              return
            }

            onConfirm({
              doctorId,
              doctorName: selectedDoctor.fullName,
              date: selectedDate,
              time,
            })
          }}
          disabled={!canContinue}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          Confirmar disponibilidad
        </button>
      </div>
    </section>
  )
}
