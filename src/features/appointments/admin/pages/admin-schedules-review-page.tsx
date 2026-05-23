import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useAdminSchedulePlanStore } from '@/features/appointments/admin/store/use-admin-schedule-plan-store'
import type {
  AdminScheduleDayOfWeek,
  AdminSchedulePlanSlot,
} from '@/features/appointments/types/admin-schedule-plan.model'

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

function createEmptySlot(): DraftSlotInput {
  return {
    localId: crypto.randomUUID(),
    dayOfWeek: 'MONDAY',
    startTime: '08:00:00',
    endTime: '12:00:00',
    slotDurationMinutes: 30,
    maxPatientsPerSlot: 1,
  }
}

function normalizeTimeWithSeconds(value: string): string {
  if (!value) {
    return '00:00:00'
  }
  return value.length === 5 ? `${value}:00` : value
}

function parseOptionalNumber(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return undefined
  }
  const parsed = Number(trimmed)
  return Number.isNaN(parsed) ? undefined : parsed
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

function getQuarterStartMonth(quarter: number): number {
  return Math.max(0, Math.min(3, quarter - 1)) * 3
}

function getQuarterMonths(year: number, quarter: number): Date[] {
  const startMonth = getQuarterStartMonth(quarter)
  return [0, 1, 2].map((offset) => new Date(year, startMonth + offset, 1))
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

export function AdminSchedulesReviewPage() {
  const store = useAdminSchedulePlanStore()

  const [searchSpecialistId, setSearchSpecialistId] = useState('')
  const [searchYear, setSearchYear] = useState('')
  const [searchQuarter, setSearchQuarter] = useState('')
  const [searchPublished, setSearchPublished] = useState<'all' | 'true' | 'false'>(
    'all',
  )
  const [searchActiveVersion, setSearchActiveVersion] = useState<
    'all' | 'true' | 'false'
  >('all')

  const [draftSpecialistId, setDraftSpecialistId] = useState('')
  const [draftYear, setDraftYear] = useState(new Date().getFullYear().toString())
  const [draftQuarter, setDraftQuarter] = useState('1')
  const [draftSlots, setDraftSlots] = useState<DraftSlotInput[]>([createEmptySlot()])

  const [blockStartDate, setBlockStartDate] = useState('')
  const [blockEndDate, setBlockEndDate] = useState('')
  const [blockStartTime, setBlockStartTime] = useState('09:00')
  const [blockEndTime, setBlockEndTime] = useState('11:00')
  const [blockReason, setBlockReason] = useState('')

  const [publishFacilityId, setPublishFacilityId] = useState('')

  const selectedPlan = store.selectedPlan
  const plans = store.plansPage?.content ?? []
  const draftYearAsNumber = Number(draftYear) || new Date().getFullYear()
  const draftQuarterAsNumber = Number(draftQuarter) || 1

  const quarterMonths = useMemo(
    () => getQuarterMonths(draftYearAsNumber, draftQuarterAsNumber),
    [draftQuarterAsNumber, draftYearAsNumber],
  )

  const canCreateDraft = useMemo(() => {
    return (
      draftSpecialistId.trim() !== '' &&
      Number(draftYear) >= 2020 &&
      Number(draftQuarter) >= 1 &&
      Number(draftQuarter) <= 4 &&
      draftSlots.length > 0
    )
  }, [draftQuarter, draftSlots.length, draftSpecialistId, draftYear])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!searchSpecialistId.trim()) {
      return
    }
    void store.loadPlans({
      specialistId: searchSpecialistId.trim(),
      year: parseOptionalNumber(searchYear),
      quarter: parseOptionalNumber(searchQuarter),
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
      planYear: Number(draftYear),
      planQuarter: Number(draftQuarter),
      slots: draftSlots.map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        startTime: normalizeTimeWithSeconds(slot.startTime),
        endTime: normalizeTimeWithSeconds(slot.endTime),
        slotDurationMinutes: Number(slot.slotDurationMinutes),
        maxPatientsPerSlot: Number(slot.maxPatientsPerSlot),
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
    if (!selectedPlan || !publishFacilityId.trim()) {
      return
    }
    const published = await store.publishPlan({
      planId: selectedPlan.id,
      facilityId: publishFacilityId.trim(),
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

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Administracion de Horarios Medicos
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Crea planes trimestrales en borrador, agrega bloqueos y publica
          manualmente la version activa para una sede.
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
                  specialistId
                </span>
                <input
                  value={searchSpecialistId}
                  onChange={(event) => setSearchSpecialistId(event.target.value)}
                  placeholder="UUID del medico/especialista"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Anio</span>
                <input
                  type="number"
                  value={searchYear}
                  onChange={(event) => setSearchYear(event.target.value)}
                  placeholder="Ej. 2026"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-sm font-medium text-slate-700">Trimestre</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={searchQuarter}
                  onChange={(event) => setSearchQuarter(event.target.value)}
                  placeholder="1-4"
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
              <div className="grid gap-4 md:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">
                    specialistId
                  </span>
                  <input
                    value={draftSpecialistId}
                    onChange={(event) => setDraftSpecialistId(event.target.value)}
                    placeholder="UUID del medico/especialista"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">Anio</span>
                  <input
                    type="number"
                    min={2020}
                    max={2100}
                    value={draftYear}
                    onChange={(event) => setDraftYear(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-sm font-medium text-slate-700">
                    Trimestre
                  </span>
                  <select
                    value={draftQuarter}
                    onChange={(event) => setDraftQuarter(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-200 focus:border-brand-500 focus:ring-2"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </label>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">
                      Plantillas de slots
                    </h4>
                    <p className="text-xs text-slate-500">
                      Configura bloques semanales y verifica su impacto en el
                      calendario trimestral.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSlots((current) => [...current, createEmptySlot()])
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Agregar slot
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
                          Slot {index + 1}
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

                      <div className="grid gap-2 md:grid-cols-5">
                        <label className="space-y-1">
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

                        <label className="space-y-1">
                          <span className="text-xs text-slate-500">
                            Duracion (min)
                          </span>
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

                        <label className="space-y-1">
                          <span className="text-xs text-slate-500">Max por slot</span>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={slot.maxPatientsPerSlot}
                            onChange={(event) =>
                              updateSlot(
                                slot.localId,
                                'maxPatientsPerSlot',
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
                    Calendario visual del trimestre
                  </h5>
                  <p className="mt-1 text-xs text-slate-500">
                    Cada dia muestra los slots que aplican segun el dia de semana
                    configurado.
                  </p>

                  <div className="mt-4 grid gap-4 xl:grid-cols-3">
                    {quarterMonths.map((monthStart) => {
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
                            {calendarCells.map((dateCell, index) => {
                              if (!dateCell) {
                                return (
                                  <div
                                    key={`empty-${index}`}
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
                                      {daySlots.length > 2 ? (
                                        <p className="text-[9px] text-slate-500">
                                          +{daySlots.length - 2} mas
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
                      V{plan.versionNumber} - {plan.planYear}Q{plan.planQuarter}
                    </p>
                    <p className="text-xs text-slate-600">
                      {plan.id.slice(0, 8)}... | {plan.published ? 'Publicado' : 'Borrador'} |{' '}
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
                    <strong>Specialist:</strong> {selectedPlan.specialistId}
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
                    Slots ({selectedPlan.slots.length})
                  </summary>
                  <ul className="space-y-1 px-3 pb-3 text-xs text-slate-700">
                    {selectedPlan.slots.map((slot) => (
                      <li key={slot.id ?? `${slot.dayOfWeek}-${slot.startTime}`}>
                        {slot.dayOfWeek} {slot.startTime}-{slot.endTime} |{' '}
                        {slot.slotDurationMinutes} min | max {slot.maxPatientsPerSlot}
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
                  <input
                    value={publishFacilityId}
                    onChange={(event) => setPublishFacilityId(event.target.value)}
                    placeholder="facilityId (UUID)"
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                  />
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
