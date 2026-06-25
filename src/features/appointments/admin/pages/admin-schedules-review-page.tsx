import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useAdminSchedulePlanStore } from '@/features/appointments/admin/store/use-admin-schedule-plan-store'
import { appPaths } from '@/features/appointments/routes/paths'
import type { AdminScheduleDayOfWeek } from '@/features/appointments/types/admin-schedule-plan.model'
import { useAdminLookups } from '@/shared/hooks/useAdminLookups'

function formatPlanPeriod(startDate: string, endDate: string): string {
  return `${startDate} → ${endDate}`
}

function normalizeTimeWithSeconds(value: string): string {
  if (!value) {
    return '00:00:00'
  }
  return value.length === 5 ? `${value}:00` : value
}

function compactTime(value: string): string {
  return value.slice(0, 5)
}

const WEEKDAY_ORDER: AdminScheduleDayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

const MONTH_LABEL = new Intl.DateTimeFormat('es-CO', {
  month: 'long',
  year: 'numeric',
})

function mapDateToScheduleDay(date: Date): AdminScheduleDayOfWeek {
  const jsDay = date.getDay()
  return jsDay === 0 ? 'SUNDAY' : WEEKDAY_ORDER[jsDay - 1]
}

function getMonthsInRange(startDate: string, endDate: string): Date[] {
  if (!startDate || !endDate) {
    return []
  }
  const [startYear, startMonth] = startDate.split('-').map(Number)
  const [endYear, endMonth] = endDate.split('-').map(Number)
  const months: Date[] = []
  let cursor = new Date(startYear, startMonth - 1, 1)
  const limit = new Date(endYear, endMonth - 1, 1)

  while (cursor <= limit) {
    months.push(new Date(cursor))
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
  }

  return months
}

function getCalendarCells(monthDate: Date): Array<Date | null> {
  const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
  const daysInMonth = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth() + 1,
    0,
  ).getDate()
  const leading = (start.getDay() + 6) % 7
  const cells: Array<Date | null> = []

  for (let i = 0; i < leading; i += 1) {
    cells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(monthDate.getFullYear(), monthDate.getMonth(), day))
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }

  return cells
}

export function AdminSchedulesReviewPage() {
  const store = useAdminSchedulePlanStore()
  const { specialists, sedes } = useAdminLookups()

  const [searchSpecialistId, setSearchSpecialistId] = useState('')
  const [searchStartDate, setSearchStartDate] = useState('')
  const [searchEndDate, setSearchEndDate] = useState('')
  const [searchPublished, setSearchPublished] = useState<'all' | 'true' | 'false'>(
    'all',
  )
  const [searchActiveVersion, setSearchActiveVersion] = useState<
    'all' | 'true' | 'false'
  >('all')

  const [blockStartDate, setBlockStartDate] = useState('')
  const [blockEndDate, setBlockEndDate] = useState('')
  const [blockStartTime, setBlockStartTime] = useState('09:00')
  const [blockEndTime, setBlockEndTime] = useState('11:00')
  const [blockReason, setBlockReason] = useState('')

  const [publishSedeId, setPublishSedeId] = useState('')

  const selectedPlan = store.selectedPlan
  const plans = store.plansPage?.content ?? []
  const selectedPlanMonths = useMemo(() => {
    if (!selectedPlan) {
      return []
    }
    return getMonthsInRange(selectedPlan.startDate, selectedPlan.endDate)
  }, [selectedPlan])

  useEffect(() => {
    if (selectedPlan) {
      setPublishSedeId(String(selectedPlan.sedeId))
    }
  }, [selectedPlan])

  useEffect(() => {
    if (!searchSpecialistId && specialists.length > 0) {
      setSearchSpecialistId(specialists[0].id)
    }
  }, [searchSpecialistId, specialists])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!searchSpecialistId.trim()) {
      return
    }
    void store.loadPlans({
      specialistId: searchSpecialistId.trim(),
      startDate: searchStartDate || undefined,
      endDate: searchEndDate || undefined,
      published:
        searchPublished === 'all' ? undefined : searchPublished === 'true',
      activeVersion:
        searchActiveVersion === 'all'
          ? undefined
          : searchActiveVersion === 'true',
    })
  }

  const handleAddBlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedPlan) {
      return
    }
    const updated = await store.addBlock(selectedPlan.id, {
      startDate: blockStartDate,
      endDate: blockEndDate,
      startTime: normalizeTimeWithSeconds(blockStartTime),
      endTime: normalizeTimeWithSeconds(blockEndTime),
      reason: blockReason,
    })
    if (updated) {
      setBlockReason('')
    }
  }

  const handlePublish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedPlan || !publishSedeId.trim()) {
      return
    }
    const published = await store.publishPlan({
      planId: selectedPlan.id,
      sedeId: Number(publishSedeId),
    })
    if (published) {
      await store.refreshLastSearch()
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Administracion de Horarios Medicos
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              Primero busca planes por medico. Luego crea nuevos horarios desde la
              vista dedicada.
            </p>
          </div>
          <Link
            href={appPaths.admin.schedulesCreate}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Ir a crear horarios
          </Link>
        </div>
      </header>

      {store.error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {store.error}
        </div>
      ) : null}
      {store.successMessage ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {store.successMessage}
        </div>
      ) : null}

      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold text-slate-900">
          Buscar planes de horario
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Especialista</span>
            <select
              value={searchSpecialistId}
              onChange={(event) => setSearchSpecialistId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            >
              <option value="">-- Selecciona especialista --</option>
              {specialists.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} {s.specialty ? `(${s.specialty})` : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Desde</span>
            <input
              type="date"
              value={searchStartDate}
              onChange={(event) => setSearchStartDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Hasta</span>
            <input
              type="date"
              value={searchEndDate}
              onChange={(event) => setSearchEndDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Publicado</span>
            <select
              value={searchPublished}
              onChange={(event) =>
                setSearchPublished(event.target.value as 'all' | 'true' | 'false')
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            >
              <option value="all">Todos</option>
              <option value="true">Si</option>
              <option value="false">No</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Version activa</span>
            <select
              value={searchActiveVersion}
              onChange={(event) =>
                setSearchActiveVersion(
                  event.target.value as 'all' | 'true' | 'false',
                )
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
            >
              <option value="all">Todos</option>
              <option value="true">Si</option>
              <option value="false">No</option>
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={store.loading}
          className="mt-4 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          {store.loading ? 'Consultando...' : 'Consultar planes'}
        </button>
      </form>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Planes encontrados</h3>
          {!store.hasSearched ? (
            <p className="mt-3 text-sm text-slate-500">
              Ejecuta una busqueda para listar versiones de plan.
            </p>
          ) : null}
          {store.isEmpty ? (
            <p className="mt-3 text-sm text-slate-500">
              No hay planes para los filtros consultados.
            </p>
          ) : null}
          <ul className="mt-3 space-y-2">
            {plans.map((plan) => (
              <li key={plan.id}>
                <button
                  type="button"
                  onClick={() => void store.loadPlanDetail(plan.id)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm transition hover:border-brand-300 hover:bg-brand-50"
                >
                  <p className="font-semibold text-slate-900">
                    V{plan.versionNumber} - {formatPlanPeriod(plan.startDate, plan.endDate)}
                  </p>
                  <p className="text-xs text-slate-600">
                    Sede {plan.sedeId} | {plan.id.slice(0, 8)}... |{' '}
                    {plan.published ? 'Publicado' : 'Borrador'} |{' '}
                    {plan.activeVersion ? 'Activo' : 'Inactivo'}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Detalle del plan</h3>
          {!selectedPlan ? (
            <p className="mt-3 text-sm text-slate-500">
              Selecciona un plan para ver detalle, bloquear o publicar.
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                <p>
                  <strong>ID:</strong> {selectedPlan.id}
                </p>
                <p>
                  <strong>Medico:</strong> {selectedPlan.specialistId}
                </p>
                <p>
                  <strong>Periodo:</strong>{' '}
                  {formatPlanPeriod(selectedPlan.startDate, selectedPlan.endDate)}
                </p>
                <p>
                  <strong>Sede:</strong> {selectedPlan.sedeId}
                </p>
                <p>
                  <strong>Version:</strong> {selectedPlan.versionNumber}
                </p>
                <p>
                  <strong>Estado:</strong>{' '}
                  {selectedPlan.published ? 'Publicado' : 'Borrador'} /{' '}
                  {selectedPlan.activeVersion ? 'Activo' : 'Inactivo'}
                </p>
              </div>

              <details className="rounded-lg border border-slate-200">
                <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-slate-800">
                  Espacios ({selectedPlan.slots.length})
                </summary>
                <ul className="space-y-1 px-3 pb-3 text-xs text-slate-700">
                  {selectedPlan.slots.map((slot) => (
                    <li key={slot.id ?? `${slot.dayOfWeek}-${slot.startTime}`}>
                      {slot.dayOfWeek} {slot.startTime}-{slot.endTime} | consultorio{' '}
                      {slot.consultorioId?.slice(0, 8)}...
                    </li>
                  ))}
                </ul>
              </details>

              <section className="rounded-lg border border-slate-200 p-3">
                <h4 className="text-sm font-semibold text-slate-800">
                  Calendario de horarios del plan
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Visualiza los espacios configurados para cada dia del periodo.
                </p>

                <div className="mt-3 grid gap-3">
                  {selectedPlanMonths.map((monthStart) => {
                    const calendarCells = getCalendarCells(monthStart)
                    return (
                      <article
                        key={`${monthStart.getFullYear()}-${monthStart.getMonth()}`}
                        className="rounded-lg border border-slate-200 p-2"
                      >
                        <h5 className="mb-2 text-center text-sm font-semibold capitalize text-slate-800">
                          {MONTH_LABEL.format(monthStart)}
                        </h5>
                        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-slate-500">
                          <span>L</span>
                          <span>M</span>
                          <span>X</span>
                          <span>J</span>
                          <span>V</span>
                          <span>S</span>
                          <span>D</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {calendarCells.map((dateCell, cellIndex) => {
                            if (!dateCell) {
                              return (
                                <div
                                  key={`empty-${cellIndex}`}
                                  className="min-h-14 rounded-md bg-slate-50"
                                />
                              )
                            }
                            const daySlots = selectedPlan.slots.filter(
                              (slot) =>
                                slot.dayOfWeek === mapDateToScheduleDay(dateCell) &&
                                slot.active !== false,
                            )
                            return (
                              <div
                                key={dateCell.toISOString()}
                                className={`min-h-14 rounded-md border p-1 ${
                                  daySlots.length > 0
                                    ? 'border-brand-200 bg-brand-50'
                                    : 'border-slate-200 bg-white'
                                }`}
                              >
                                <p className="text-[10px] font-semibold text-slate-700">
                                  {dateCell.getDate()}
                                </p>
                                {daySlots.length > 0 ? (
                                  <div className="mt-1 space-y-0.5">
                                    {daySlots.slice(0, 2).map((slot) => (
                                      <p
                                        key={`${slot.id ?? slot.startTime}-${dateCell.toISOString()}`}
                                        className="rounded bg-brand-100 px-1 py-0.5 text-[9px] font-medium text-brand-800"
                                      >
                                        {compactTime(slot.startTime)}-{compactTime(slot.endTime)}
                                      </p>
                                    ))}
                                    {daySlots.length > 2 ? (
                                      <p className="text-[9px] text-brand-700">
                                        +{daySlots.length - 2} espacios
                                      </p>
                                    ) : null}
                                  </div>
                                ) : null}
                              </div>
                            )
                          })}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>

              <form onSubmit={handleAddBlock} className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-800">Agregar bloqueo</h4>
                <div className="grid gap-2">
                  <input
                    type="date"
                    value={blockStartDate}
                    onChange={(event) => setBlockStartDate(event.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
                  <input
                    type="date"
                    value={blockEndDate}
                    onChange={(event) => setBlockEndDate(event.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
                  <input
                    type="time"
                    value={blockStartTime}
                    onChange={(event) => setBlockStartTime(event.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
                  <input
                    type="time"
                    value={blockEndTime}
                    onChange={(event) => setBlockEndTime(event.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
                  <input
                    value={blockReason}
                    onChange={(event) => setBlockReason(event.target.value)}
                    placeholder="Motivo (opcional)"
                    className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={store.submitting}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Agregar bloqueo
                </button>
              </form>

              <div className="flex gap-2">
                <Link
                  href={`${appPaths.admin.schedulesCreate}?planId=${selectedPlan.id}`}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Editar plan
                </Link>
                {selectedPlan.published ? (
                  <button
                    type="button"
                    disabled={store.submitting}
                    onClick={async () => {
                      await store.unpublishPlan(selectedPlan.id)
                      await store.refreshLastSearch()
                    }}
                    className="flex-1 rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Despublicar
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={store.submitting || !publishSedeId.trim()}
                    onClick={async () => {
                      await store.publishPlan({
                        planId: selectedPlan.id,
                        sedeId: Number(publishSedeId),
                      })
                      await store.refreshLastSearch()
                    }}
                    className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                  >
                    Publicar
                  </button>
                )}
              </div>

              <form onSubmit={handlePublish} className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-800">
                  Publicacion manual
                </h4>
                <select
                  value={publishSedeId}
                  onChange={(event) => setPublishSedeId(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                >
                  <option value="">-- Selecciona sede --</option>
                  {sedes.map((sede) => (
                    <option key={sede.id} value={String(sede.id)}>
                      {sede.nombre}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={store.submitting || selectedPlan.published}
                  className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  Publicar plan
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
