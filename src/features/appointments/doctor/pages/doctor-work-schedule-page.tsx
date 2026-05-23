import { useEffect, useMemo, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { WorkDaysCalendar } from '@/features/appointments/doctor/components/work-days-calendar'
import { useDoctorScheduleStore } from '@/features/appointments/doctor/store/use-doctor-schedule-store'
import { useAuth } from '@/features/login/context/AuthContext'
import { toMonthLabel } from '@/features/appointments/utils/date'
import { decodeJwt } from '@/shared/lib/auth/jwt'
import type {
  DoctorScheduleDayOfWeek,
  DoctorScheduleTemplate,
} from '@/features/appointments/types/doctor-schedule.model'

type QueryMode =
  | 'templates'
  | 'templateByDay'
  | 'availabilityByDate'
  | 'availabilityRange'

function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toInitialRange() {
  const from = new Date()
  const to = new Date()
  to.setDate(to.getDate() + 6)
  return {
    from: toIsoDate(from),
    to: toIsoDate(to),
  }
}

function formatTime(time: string): string {
  return time.length >= 5 ? time.slice(0, 5) : time
}

function toDayOfWeek(date: Date): DoctorScheduleDayOfWeek {
  const day = date.getDay()
  return DAY_OPTIONS[(day + 6) % 7]
}

function getMonthDatesWithTemplates(
  monthIso: string,
  templateDays: DoctorScheduleDayOfWeek[],
): string[] {
  if (templateDays.length === 0) {
    return []
  }
  const [year, month] = monthIso.split('-').map(Number)
  const date = new Date(year, month - 1, 1)
  const result: string[] = []
  const daySet = new Set(templateDays)
  while (date.getMonth() === month - 1) {
    if (daySet.has(toDayOfWeek(date))) {
      result.push(toIsoDate(date))
    }
    date.setDate(date.getDate() + 1)
  }
  return result
}

const DAY_OPTIONS: DoctorScheduleDayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

const DAY_LABEL: Record<DoctorScheduleDayOfWeek, string> = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miércoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
}

const IS_DOCTOR_SCHEDULE_MOCK =
  process.env.NEXT_PUBLIC_APPOINTMENTS_DOCTOR_SCHEDULE_MOCK === 'true'
const DEFAULT_MOCK_DOCTOR_ID = 'usr-doctor-1'

export function DoctorWorkSchedulePage() {
  const { role, token } = useAuth()
  const isMedicoUser = role === 'medico'
  const tokenDoctorId = useMemo(() => {
    const payload = token ? decodeJwt(token) : null
    return typeof payload?.sub === 'string' ? payload.sub.trim() : ''
  }, [token])
  const initialRange = useMemo(() => toInitialRange(), [])
  const [queryMode, setQueryMode] = useState<QueryMode>('templates')
  const [sedeId, setSedeId] = useState(1)
  const [doctorId, setDoctorId] = useState('')
  const [dayOfWeek, setDayOfWeek] = useState<DoctorScheduleDayOfWeek>('MONDAY')
  const [date, setDate] = useState(initialRange.from)
  const [fromDate, setFromDate] = useState(initialRange.from)
  const [toDate, setToDate] = useState(initialRange.to)
  const [localError, setLocalError] = useState<string | null>(null)

  const {
    loading,
    error,
    successMessage,
    isEmpty,
    templates,
    templateByDay,
    availabilityByDate,
    availabilityRange,
    loadTemplates,
    loadTemplateByDay,
    loadAvailabilityByDate,
    loadAvailabilityRange,
  } = useDoctorScheduleStore()

  const calendarMonth = useMemo(() => {
    if (queryMode === 'availabilityByDate') {
      return date.slice(0, 7)
    }
    return fromDate.slice(0, 7)
  }, [date, fromDate, queryMode])

  const highlightedDates = useMemo(() => {
    const templateDaysFromList = (list: DoctorScheduleTemplate[]) =>
      list.map((item) => item.dayOfWeek)

    if (queryMode === 'templates') {
      return getMonthDatesWithTemplates(calendarMonth, templateDaysFromList(templates))
    }
    if (queryMode === 'templateByDay') {
      return getMonthDatesWithTemplates(
        calendarMonth,
        templateByDay ? [templateByDay.dayOfWeek] : [],
      )
    }
    if (queryMode === 'availabilityByDate') {
      return availabilityByDate.length > 0 ? [date] : []
    }
    if (queryMode === 'availabilityRange') {
      return (availabilityRange?.days ?? [])
        .filter((day) => day.slots.length > 0)
        .map((day) => day.date)
    }
    return []
  }, [
    availabilityByDate.length,
    availabilityRange?.days,
    calendarMonth,
    date,
    queryMode,
    templateByDay,
    templates,
  ])

  const usesDateRange = queryMode === 'availabilityRange'
  const usesSingleDate = queryMode === 'availabilityByDate'
  const availabilityByDateSummary = useMemo(() => {
    const ordered = [...availabilityByDate].sort((a, b) =>
      a.time.localeCompare(b.time),
    )
    return {
      total: ordered.length,
      firstTime: ordered[0]?.time ?? null,
      lastTime: ordered[ordered.length - 1]?.time ?? null,
      uniqueDurations: [...new Set(ordered.map((slot) => slot.durationMinutes))],
      ordered,
    }
  }, [availabilityByDate])
  const availabilityRangeSummary = useMemo(() => {
    const days = availabilityRange?.days ?? []
    const withAvailability = days.filter((day) => day.slots.length > 0)
    const maxDay = withAvailability.reduce<{ date: string; slots: number } | null>(
      (best, day) => {
        if (!best || day.slots.length > best.slots) {
          return { date: day.date, slots: day.slots.length }
        }
        return best
      },
      null,
    )
    return {
      totalDays: days.length,
      daysWithAvailability: withAvailability.length,
      maxDay,
    }
  }, [availabilityRange?.days])

  useEffect(() => {
    if (isMedicoUser) {
      if (IS_DOCTOR_SCHEDULE_MOCK) {
        if (doctorId !== DEFAULT_MOCK_DOCTOR_ID) {
          setDoctorId(DEFAULT_MOCK_DOCTOR_ID)
        }
      } else if (tokenDoctorId && doctorId !== tokenDoctorId) {
        setDoctorId(tokenDoctorId)
      }
      return
    }

    if (IS_DOCTOR_SCHEDULE_MOCK && !doctorId) {
      setDoctorId(DEFAULT_MOCK_DOCTOR_ID)
    }
  }, [doctorId, isMedicoUser, tokenDoctorId])

  useEffect(() => {
    if (!doctorId.trim() || queryMode !== 'templates') {
      return
    }
    void loadTemplates({
      doctorId: doctorId.trim(),
      sedeId,
    })
  }, [doctorId, loadTemplates, queryMode, sedeId])

  const runQuery = async () => {
    setLocalError(null)
    if (!doctorId.trim()) {
      setLocalError('Debes indicar un doctorId para este tipo de consulta.')
      return
    }
    if (usesDateRange && fromDate > toDate) {
      setLocalError('La fecha Desde no puede ser mayor que Hasta.')
      return
    }

    if (queryMode === 'templates') {
      await loadTemplates({ doctorId: doctorId.trim(), sedeId })
      return
    }
    if (queryMode === 'templateByDay') {
      await loadTemplateByDay({ doctorId: doctorId.trim(), sedeId, dayOfWeek })
      return
    }
    if (queryMode === 'availabilityByDate') {
      await loadAvailabilityByDate({
        doctorId: doctorId.trim(),
        sedeId,
        date,
      })
      return
    }
    await loadAvailabilityRange({
      doctorId: doctorId.trim(),
      sedeId,
      from: fromDate,
      to: toDate,
    })
  }

  return (
    <section>
      <DoctorPageHeader
        title="Consulta tu horario médico"
        subtitle="Revisa plantillas semanales y disponibilidad por fecha o rango."
        rightSlot={
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
            {toMonthLabel(calendarMonth)}
          </span>
        }
      />

      <section className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs text-slate-500">
            Tipo de consulta
            <select
              value={queryMode}
              onChange={(event) => setQueryMode(event.target.value as QueryMode)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
            >
              <option value="templates">Plantillas del médico</option>
              <option value="templateByDay">Plantilla por día</option>
              <option value="availabilityByDate">Disponibilidad por fecha</option>
              <option value="availabilityRange">Disponibilidad por rango</option>
            </select>
          </label>

          <label className="text-xs text-slate-500">
            Sede ID
            <input
              type="number"
              min={1}
              value={sedeId}
              onChange={(event) => setSedeId(Number(event.target.value) || 1)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
            />
          </label>

          {isMedicoUser ? (
            <label className="text-xs text-slate-500">
              Doctor ID (sesión)
              <input
                type="text"
                value={doctorId}
                readOnly
                className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-100 px-2 py-2 text-sm text-slate-800"
              />
            </label>
          ) : (
            <label className="text-xs text-slate-500">
              Doctor ID
              <input
                type="text"
                value={doctorId}
                onChange={(event) => setDoctorId(event.target.value)}
                placeholder="UUID del médico"
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
              />
            </label>
          )}

          <label className="text-xs text-slate-500">
            Día de semana
            <select
              value={dayOfWeek}
              onChange={(event) =>
                setDayOfWeek(event.target.value as DoctorScheduleDayOfWeek)
              }
              disabled={queryMode !== 'templateByDay'}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800 disabled:bg-slate-100"
            >
              {DAY_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {DAY_LABEL[item]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {usesSingleDate ? (
          <div className="mt-3 grid gap-3 md:grid-cols-1">
            <label className="text-xs text-slate-500">
              Fecha puntual
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
              />
            </label>
          </div>
        ) : null}

        {usesDateRange ? (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <label className="text-xs text-slate-500">
              Desde
              <input
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
              />
            </label>
            <label className="text-xs text-slate-500">
              Hasta
              <input
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-800"
              />
            </label>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void runQuery()}
            disabled={loading}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
          >
            {loading ? 'Consultando...' : 'Consultar horario'}
          </button>
          <p className="text-xs text-slate-500">
            {usesSingleDate
              ? 'Este modo usa una fecha puntual.'
              : usesDateRange
                ? 'Este modo usa rango de fechas (Desde/Hasta).'
                : 'Este modo no usa filtro de fechas.'}
          </p>
        </div>

        {!doctorId.trim() ? (
          <p className="mt-3 text-xs text-amber-700">
            Ingresa el doctor ID para consultar plantillas o disponibilidad.
          </p>
        ) : null}
      </section>

      {localError ? (
        <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {localError}
        </p>
      ) : null}

      {error ? (
        <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {successMessage ? (
        <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {successMessage}
        </p>
      ) : null}

      {isEmpty ? (
        <p className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
          No hay información para los filtros seleccionados.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <WorkDaysCalendar
          month={calendarMonth}
          highlightedDates={highlightedDates}
          title="Días marcados según plantillas/disponibilidad de la consulta actual."
        />

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
            <h3 className="border-b border-slate-200 pb-3 text-center text-lg font-semibold text-slate-900">
              Resumen
            </h3>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold">Modo:</span>{' '}
                {queryMode === 'templates' && 'Plantillas'}
                {queryMode === 'templateByDay' && 'Plantilla por día'}
                {queryMode === 'availabilityByDate' && 'Disponibilidad por fecha'}
                {queryMode === 'availabilityRange' && 'Disponibilidad por rango'}
              </p>
              <p>
                <span className="font-semibold">Sede:</span> {sedeId}
              </p>
              <p>
                <span className="font-semibold">Doctor:</span>{' '}
                {doctorId || 'No definido'}
              </p>
              {availabilityRange ? (
                <p>
                  <span className="font-semibold">Slots disponibles:</span>{' '}
                  {availabilityRange.totalAvailableSlots}
                </p>
              ) : null}
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
        {queryMode === 'templates' ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Plantillas semanales</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Día</th>
                    <th className="px-3 py-2">Inicio</th>
                    <th className="px-3 py-2">Fin</th>
                    <th className="px-3 py-2">Duración</th>
                    <th className="px-3 py-2">Cupos</th>
                  </tr>
                </thead>
                <tbody>
                  {templates.map((template) => (
                    <tr key={template.id} className="border-t border-slate-100">
                      <td className="px-3 py-2">{DAY_LABEL[template.dayOfWeek]}</td>
                      <td className="px-3 py-2">{formatTime(template.startTime)}</td>
                      <td className="px-3 py-2">{formatTime(template.endTime)}</td>
                      <td className="px-3 py-2">{template.slotDurationMinutes} min</td>
                      <td className="px-3 py-2">{template.maxPatientsPerSlot}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {queryMode === 'templateByDay' && templateByDay ? (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-slate-900">
              Plantilla para {DAY_LABEL[templateByDay.dayOfWeek]}
            </h3>
            <p className="text-sm text-slate-700">
              Horario: {formatTime(templateByDay.startTime)} - {formatTime(templateByDay.endTime)}
            </p>
            <p className="text-sm text-slate-700">
              Duración por slot: {templateByDay.slotDurationMinutes} minutos
            </p>
            <p className="text-sm text-slate-700">
              Cupos por slot: {templateByDay.maxPatientsPerSlot}
            </p>
          </div>
        ) : null}

        {queryMode === 'availabilityByDate' ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Disponibilidad para {date}
            </h3>

            <div className="grid gap-3 md:grid-cols-3">
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Slots disponibles</p>
                <p className="text-2xl font-bold text-slate-900">
                  {availabilityByDateSummary.total}
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Primera hora</p>
                <p className="text-lg font-semibold text-slate-900">
                  {availabilityByDateSummary.firstTime
                    ? formatTime(availabilityByDateSummary.firstTime)
                    : '—'}
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Última hora</p>
                <p className="text-lg font-semibold text-slate-900">
                  {availabilityByDateSummary.lastTime
                    ? formatTime(availabilityByDateSummary.lastTime)
                    : '—'}
                </p>
              </article>
            </div>

            <div className="rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                Horarios disponibles
              </div>
              <div className="max-h-80 overflow-y-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-white text-left text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Hora</th>
                      <th className="px-3 py-2">Duración</th>
                    </tr>
                  </thead>
                  <tbody>
                    {availabilityByDateSummary.ordered.map((slot) => (
                      <tr key={`${slot.date}-${slot.time}`} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {formatTime(slot.time)}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {slot.durationMinutes} min
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {queryMode === 'availabilityRange' && availabilityRange ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Disponibilidad del {availabilityRange.fromDate} al {availabilityRange.toDate}
            </h3>

            <div className="grid gap-3 md:grid-cols-3">
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Total de slots</p>
                <p className="text-2xl font-bold text-slate-900">
                  {availabilityRange.totalAvailableSlots}
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Días consultados</p>
                <p className="text-2xl font-bold text-slate-900">
                  {availabilityRangeSummary.totalDays}
                </p>
              </article>
              <article className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs uppercase text-slate-500">Días con disponibilidad</p>
                <p className="text-2xl font-bold text-slate-900">
                  {availabilityRangeSummary.daysWithAvailability}
                </p>
              </article>
            </div>

            {availabilityRangeSummary.maxDay ? (
              <p className="text-xs text-slate-600">
                Día con mayor disponibilidad: {availabilityRangeSummary.maxDay.date} (
                {availabilityRangeSummary.maxDay.slots} slots)
              </p>
            ) : null}

            <div className="space-y-3">
              {availabilityRange.days.map((day) => (
                <article
                  key={day.date}
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {day.date} ({day.slots.length} slots)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {day.slots.map((slot) => (
                      <span
                        key={`${day.date}-${slot.time}`}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                      >
                        {formatTime(slot.time)} ({slot.availableSeats})
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </section>
  )
}
