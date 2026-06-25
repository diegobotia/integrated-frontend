import type { FormEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { randomUUID } from '@/shared/lib/utils'
import { useAdminSchedulePlanStore } from '@/features/appointments/admin/store/use-admin-schedule-plan-store'
import { appPaths } from '@/features/appointments/routes/paths'
import type {
  AdminConsultorioOption,
  AdminScheduleDayOfWeek,
  AdminSchedulePlanSlot,
} from '@/features/appointments/types/admin-schedule-plan.model'
import { useAdminLookups } from '@/shared/hooks/useAdminLookups'

function mapSlotToDraftSlot(
  slot: AdminSchedulePlanSlot,
): DraftSlotInput {
  return {
    id: slot.id,
    localId: slot.id ?? randomUUID(),
    dayOfWeek: slot.dayOfWeek,
    startTime: slot.startTime,
    endTime: slot.endTime,
    slotDurationMinutes: slot.slotDurationMinutes,
    maxPatientsPerSlot: slot.maxPatientsPerSlot,
    consultorioId: slot.consultorioId,
  }
}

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
    localId: randomUUID(),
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

function compactTime(value: string): string {
  return value.slice(0, 5)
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

function mapDateToScheduleDay(date: Date): AdminScheduleDayOfWeek {
  const jsDay = date.getDay()
  return jsDay === 0 ? 'SUNDAY' : WEEKDAY_ORDER[jsDay - 1]
}

function formatPlanPeriod(startDate: string, endDate: string): string {
  return `${startDate} → ${endDate}`
}

export function AdminSchedulesCreatePage({ planId }: { planId?: string }) {
  const store = useAdminSchedulePlanStore()
  const { specialists, sedes, loadConsultorios } = useAdminLookups()

  const [draftSpecialistId, setDraftSpecialistId] = useState('')
  const [draftSedeId, setDraftSedeId] = useState('')
  const [draftStartDate, setDraftStartDate] = useState(defaultStartDate())
  const [draftEndDate, setDraftEndDate] = useState(defaultEndDate(defaultStartDate()))
  const [draftConsultorios, setDraftConsultorios] = useState<AdminConsultorioOption[]>([])
  const [draftSlots, setDraftSlots] = useState<DraftSlotInput[]>([createEmptySlot()])

  const planLoadedRef = useRef(false)
  const isEditing = Boolean(planId)

  const planMonths = useMemo(
    () => getMonthsInRange(draftStartDate, draftEndDate),
    [draftEndDate, draftStartDate],
  )

  useEffect(() => {
    if (planId && !planLoadedRef.current) {
      planLoadedRef.current = true
      void store.loadPlanDetail(planId)
    }
  }, [planId, store])

  useEffect(() => {
    if (!isEditing || !store.selectedPlan || store.selectedPlan.id !== planId) {
      return
    }
    const plan = store.selectedPlan
    setDraftSpecialistId(plan.specialistId)
    setDraftSedeId(String(plan.sedeId))
    setDraftStartDate(plan.startDate)
    setDraftEndDate(plan.endDate)
    setDraftSlots(plan.slots.map(mapSlotToDraftSlot))
  }, [isEditing, planId, store.selectedPlan])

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
    if (!draftSpecialistId && specialists.length > 0) {
      setDraftSpecialistId(specialists[0].id)
    }
  }, [draftSpecialistId, specialists])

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

  const buildFormPayload = () => ({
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

  const handleCreateDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canCreateDraft) {
      return
    }

    const created = await store.createDraftPlan(buildFormPayload())

    if (created) {
      setDraftSlots([createEmptySlot(draftConsultorios[0]?.id ?? '')])
    }
  }

  const handleUpdateDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canCreateDraft || !planId) {
      return
    }

    await store.updatePlan(planId, buildFormPayload())
  }

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {isEditing ? 'Editar horarios medicos' : 'Crear horarios medicos'}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              {isEditing
                ? 'Modifica el borrador del plan de horarios existente.'
                : 'Crea versiones borrador por rango de fechas, asigna consultorio por espacio y prepara la configuracion para publicar posteriormente.'
              }
            </p>
          </div>
          <Link
            href={appPaths.admin.schedules}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Volver a planes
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

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Version borrador</h3>
        <form onSubmit={isEditing ? handleUpdateDraft : handleCreateDraft} className="mt-4 space-y-4">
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
            {store.submitting
              ? 'Guardando...'
              : isEditing
                ? 'Actualizar borrador'
                : 'Crear borrador'}
          </button>
        </form>
      </section>
    </section>
  )
}
