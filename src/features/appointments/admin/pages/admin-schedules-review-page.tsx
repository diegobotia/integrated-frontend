import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useAdminSchedulePlanStore } from '@/features/appointments/admin/store/use-admin-schedule-plan-store'
import type {
  AdminConsultorioOption,
  AdminScheduleDayOfWeek,
  AdminSchedulePlanSlot,
} from '@/features/appointments/types/admin-schedule-plan.model'
import { useAdminLookups } from '@/shared/hooks/useAdminLookups'

interface DraftSlotInput extends AdminSchedulePlanSlot {
  localId: string
}

const DAY_OPTIONS: AdminScheduleDayOfWeek[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

function formatDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function defaultStartDate(): string {
  const now = new Date()
  return formatDateInput(new Date(now.getFullYear(), now.getMonth(), 1))
}

function defaultEndDate(startDate: string): string {
  const [year, month] = startDate.split('-').map(Number)
  return formatDateInput(new Date(year, month + 2, 0))
}

function createEmptySlot(consultorioId = ''): DraftSlotInput {
  return {
    localId: crypto.randomUUID(),
    dayOfWeek: 'MONDAY',
    startTime: '08:00:00',
    endTime: '12:00:00',
    slotDurationMinutes: 30,
    maxPatientsPerSlot: 1,
    consultorioId,
  }
}

function normalizeTimeWithSeconds(value: string): string {
  if (!value) {
    return '00:00:00'
  }
  return value.length === 5 ? `${value}:00` : value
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

const WEEKDAY_LABEL: Record<AdminScheduleDayOfWeek, string> = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miercoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sabado',
  SUNDAY: 'Domingo',
}

const MONTH_LABEL = new Intl.DateTimeFormat('es-CO', {
  month: 'long',
  year: 'numeric',
})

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

function mapDateToScheduleDay(date: Date): AdminScheduleDayOfWeek {
  const jsDay = date.getDay()
  return jsDay === 0 ? 'SUNDAY' : WEEKDAY_ORDER[jsDay - 1]
}

function compactTime(value: string): string {
  return value.slice(0, 5)
}

function formatPlanPeriod(startDate: string, endDate: string): string {
  return `${startDate} → ${endDate}`
}

export function AdminSchedulesReviewPage() {
  const store = useAdminSchedulePlanStore()
  const { specialists, sedes, loadConsultorios } = useAdminLookups()

  const [searchSpecialistId, setSearchSpecialistId] = useState('')
  const [searchStartDate, setSearchStartDate] = useState('')
  const [searchEndDate, setSearchEndDate] = useState('')
  const [searchPublished, setSearchPublished] = useState<'all' | 'true' | 'false'>(
    'all',
  )
  const [searchActiveVersion, setSearchActiveVersion] = useState<
    'all' | 'true' | 'false'
  >('all')

  const [draftSpecialistId, setDraftSpecialistId] = useState('')
  const [draftSedeId, setDraftSedeId] = useState('')
  const [draftStartDate, setDraftStartDate] = useState(defaultStartDate())
  const [draftEndDate, setDraftEndDate] = useState(defaultEndDate(defaultStartDate()))
  const [draftConsultorios, setDraftConsultorios] = useState<AdminConsultorioOption[]>([])
  const [draftSlots, setDraftSlots] = useState<DraftSlotInput[]>([createEmptySlot()])

  const [blockStartDate, setBlockStartDate] = useState('')
  const [blockEndDate, setBlockEndDate] = useState('')
  const [blockStartTime, setBlockStartTime] = useState('09:00')
  const [blockEndTime, setBlockEndTime] = useState('11:00')
  const [blockReason, setBlockReason] = useState('')

  const [publishSedeId, setPublishSedeId] = useState('')

  const selectedPlan = store.selectedPlan
  const plans = store.plansPage?.content ?? []

  const planMonths = useMemo(
    () => getMonthsInRange(draftStartDate, draftEndDate),
    [draftEndDate, draftStartDate],
  )

  useEffect(() => {
    if (!draftSedeId) {
      setDraftConsultorios([])
      return
    }

    void loadConsultorios(Number(draftSedeId))
      .then((items) => {
        setDraftConsultorios(items)
        setDraftSlots((current) =>
          current.map((slot) => ({
            ...slot,
            consultorioId: slot.consultorioId || items[0]?.id || '',
          })),
        )
      })
      .catch(() => setDraftConsultorios([]))
  }, [draftSedeId, loadConsultorios])

  useEffect(() => {
    if (selectedPlan) {
      setPublishSedeId(String(selectedPlan.sedeId))
    }
  }, [selectedPlan])

  const canCreateDraft = useMemo(() => {
    return (
      draftSpecialistId.trim() !== '' &&
      draftSedeId.trim() !== '' &&
      draftStartDate !== '' &&
      draftEndDate !== '' &&
      draftEndDate > draftStartDate &&
      draftSlots.length > 0 &&
      draftSlots.every((slot) => slot.consultorioId.trim() !== '')
    )
  }, [
    draftEndDate,
    draftSedeId,
    draftSlots,
    draftSpecialistId,
    draftStartDate,
  ])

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

  const handleCreateDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canCreateDraft) {
      return
    }

    const created = await store.createDraftPlan({
      specialistId: draftSpecialistId.trim(),
      sedeId: Number(draftSedeId),
      startDate: draftStartDate,
      endDate: draftEndDate,
      slots: draftSlots.map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        startTime: normalizeTimeWithSeconds(slot.startTime),
        endTime: normalizeTimeWithSeconds(slot.endTime),
        slotDurationMinutes: Number(slot.slotDurationMinutes),
        maxPatientsPerSlot: Number(slot.maxPatientsPerSlot),
        consultorioId: slot.consultorioId,
      })),
    })

    if (created) {
      await store.refreshLastSearch()
    }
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

  const updateSlot = (
    localId: string,
    field: keyof Omit<DraftSlotInput, 'localId'>,
    value: string | number,
  ) => {
    setDraftSlots((current) =>
      current.map((slot) =>
        slot.localId === localId ? { ...slot, [field]: value } : slot,
      ),
    )
  }

  const removeSlot = (localId: string) => {
    setDraftSlots((current) =>
      current.filter((slot) => slot.localId !== localId),
    )
  }

  const handleDraftStartDateChange = (value: string) => {
    setDraftStartDate(value)
    if (value && (!draftEndDate || draftEndDate <= value)) {
      setDraftEndDate(defaultEndDate(value))
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Administracion de Horarios Medicos
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Crea planes por rango de fechas (2–3 meses), asigna consultorio por slot,
          agrega bloqueos y publica manualmente la version activa para una sede.
        </p>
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

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <form
            onSubmit={handleSearch}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              Buscar planes de horario
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">
                  Especialista
                </span>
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
                <span className="text-sm font-medium text-slate-700">
                  Version activa
                </span>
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

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Crear version borrador
            </h3>
            <form onSubmit={handleCreateDraft} className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Especialista</span>
                  <select
                    value={draftSpecialistId}
                    onChange={(event) => setDraftSpecialistId(event.target.value)}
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
                  <span className="text-sm font-medium text-slate-700">Sede</span>
                  <select
                    value={draftSedeId}
                    onChange={(event) => setDraftSedeId(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  >
                    <option value="">-- Selecciona sede --</option>
                    {sedes.map((sede) => (
                      <option key={sede.id} value={String(sede.id)}>
                        {sede.nombre}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Inicio</span>
                  <input
                    type="date"
                    value={draftStartDate}
                    onChange={(event) => handleDraftStartDateChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Fin</span>
                  <input
                    type="date"
                    value={draftEndDate}
                    onChange={(event) => setDraftEndDate(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  />
                </label>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">
                      Plantillas de espacios
                    </h4>
                    <p className="text-xs text-slate-500">
                      Minimo 8 h por dia programado. Mismo consultorio todo el dia.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSlots((current) => [
                        ...current,
                        createEmptySlot(draftConsultorios[0]?.id ?? ''),
                      ])
                    }
                    disabled={!draftSedeId}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    Agregar espacio
                  </button>
                </div>

                <div className="space-y-3">
                  {draftSlots.map((slot, index) => (
                    <div
                      key={slot.localId}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800">
                          Espacio {index + 1}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeSlot(slot.localId)}
                          disabled={draftSlots.length === 1}
                          className="rounded-lg border border-rose-200 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Eliminar
                        </button>
                      </div>

                      <div className="grid gap-2 md:grid-cols-6">
                        <label className="space-y-1 md:col-span-1">
                          <span className="text-xs text-slate-500">Dia</span>
                          <select
                            value={slot.dayOfWeek}
                            onChange={(event) =>
                              updateSlot(
                                slot.localId,
                                'dayOfWeek',
                                event.target.value as AdminScheduleDayOfWeek,
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                          >
                            {DAY_OPTIONS.map((day) => (
                              <option key={day} value={day}>
                                {WEEKDAY_LABEL[day]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1">
                          <span className="text-xs text-slate-500">Inicio</span>
                          <input
                            type="time"
                            step={60}
                            value={compactTime(slot.startTime)}
                            onChange={(event) =>
                              updateSlot(slot.localId, 'startTime', event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                          />
                        </label>

                        <label className="space-y-1">
                          <span className="text-xs text-slate-500">Fin</span>
                          <input
                            type="time"
                            step={60}
                            value={compactTime(slot.endTime)}
                            onChange={(event) =>
                              updateSlot(slot.localId, 'endTime', event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                          />
                        </label>

                        <label className="space-y-1 md:col-span-2">
                          <span className="text-xs text-slate-500">Consultorio</span>
                          <select
                            value={slot.consultorioId}
                            onChange={(event) =>
                              updateSlot(slot.localId, 'consultorioId', event.target.value)
                            }
                            disabled={draftConsultorios.length === 0}
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm disabled:opacity-50"
                          >
                            <option value="">-- Consultorio --</option>
                            {draftConsultorios.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.displayName} ({c.code})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1">
                          <span className="text-xs text-slate-500">Duracion (min)</span>
                          <input
                            type="number"
                            min={5}
                            max={480}
                            value={slot.slotDurationMinutes}
                            onChange={(event) =>
                              updateSlot(
                                slot.localId,
                                'slotDurationMinutes',
                                Number(event.target.value),
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <h5 className="text-sm font-semibold text-slate-800">
                    Calendario del periodo ({formatPlanPeriod(draftStartDate, draftEndDate)})
                  </h5>
                  <p className="mt-1 text-xs text-slate-500">
                    Vista previa por dia de la semana configurado en cada espacio.
                  </p>

                  <div className="mt-4 grid gap-4 xl:grid-cols-3">
                    {planMonths.map((monthStart) => {
                      const calendarCells = getCalendarCells(monthStart)
                      return (
                        <article
                          key={`${monthStart.getFullYear()}-${monthStart.getMonth()}`}
                          className="rounded-lg border border-slate-200 p-2"
                        >
                          <h6 className="mb-2 text-center text-sm font-semibold capitalize text-slate-800">
                            {MONTH_LABEL.format(monthStart)}
                          </h6>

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
                                    className="min-h-16 rounded-md bg-slate-50"
                                  />
                                )
                              }

                              const daySlots = draftSlots.filter(
                                (slot) => slot.dayOfWeek === mapDateToScheduleDay(dateCell),
                              )

                              return (
                                <div
                                  key={dateCell.toISOString()}
                                  className={`min-h-16 rounded-md border p-1 ${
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
                                          key={`${slot.localId}-${dateCell.toISOString()}`}
                                          className="rounded bg-brand-100 px-1 py-0.5 text-[9px] font-medium text-brand-800"
                                        >
                                          {compactTime(slot.startTime)}-
                                          {compactTime(slot.endTime)}
                                        </p>
                                      ))}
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
                </div>
              </div>

              <button
                type="submit"
                disabled={store.submitting || !canCreateDraft}
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
              >
                {store.submitting ? 'Guardando...' : 'Crear borrador'}
              </button>
            </form>
          </section>
        </div>

        <aside className="space-y-6">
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
        </aside>
      </div>
    </section>
  )
}
