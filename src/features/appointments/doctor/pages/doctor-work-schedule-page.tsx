import { useEffect, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { WorkDaysCalendar } from '@/features/appointments/doctor/components/work-days-calendar'
import { mockDoctorService } from '@/features/appointments/services/adapters/mock/doctor-service.mock'
import type { WorkSchedule } from '@/features/appointments/types/domain'

export function DoctorWorkSchedulePage() {
  const [schedule, setSchedule] = useState<WorkSchedule | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    const loadSchedule = async () => {
      const draft = await mockDoctorService.getWorkScheduleDraft()
      setSchedule(draft)
    }

    void loadSchedule()
  }, [])

  const updateHourField = (
    section: 'morning' | 'afternoon',
    field: 'fromHour' | 'toHour',
    value: number,
  ) => {
    setSchedule((currentSchedule) => {
      if (!currentSchedule) {
        return currentSchedule
      }

      return {
        ...currentSchedule,
        [section]: {
          ...currentSchedule[section],
          [field]: value,
        },
      }
    })
  }

  const toggleDate = (dateIso: string) => {
    setSchedule((currentSchedule) => {
      if (!currentSchedule) {
        return currentSchedule
      }

      const normalizedDate = dateIso.trim()
      const selectedSet = new Set(
        currentSchedule.selectedDates.map((selectedDate) => selectedDate.trim()),
      )

      if (selectedSet.has(normalizedDate)) {
        selectedSet.delete(normalizedDate)
      } else {
        selectedSet.add(normalizedDate)
      }

      return {
        ...currentSchedule,
        selectedDates: [...selectedSet].sort((a, b) => a.localeCompare(b)),
      }
    })
  }

  const applySchedule = async () => {
    if (!schedule) {
      return
    }

    setIsSaving(true)
    const saved = await mockDoctorService.saveWorkSchedule(schedule)
    setSchedule(saved)
    setSavedMessage('Horario guardado exitosamente')
    setIsSaving(false)
  }

  if (!schedule) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Cargando horario laboral...
      </div>
    )
  }

  return (
    <section>
      <DoctorPageHeader
        title="Crea tu horario laboral"
        subtitle="Hola, Dra. Diana Botia"
        rightSlot={
          <select
            value={schedule.month}
            onChange={(event) =>
              setSchedule({ ...schedule, month: event.target.value })
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="2026-12">Diciembre 2026</option>
            <option value="2027-01">Enero 2027</option>
          </select>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <WorkDaysCalendar
          month={schedule.month}
          selectedDates={schedule.selectedDates}
          onToggleDate={toggleDate}
        />

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
            <h3 className="border-b border-slate-200 pb-3 text-center text-lg font-semibold text-slate-900">
              Intervalos de Horas
            </h3>

            <div className="mt-4 space-y-5">
              <div>
                <p className="text-sm font-semibold text-slate-800">Horario Manana</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label className="text-xs text-slate-500">
                    Desde
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={schedule.morning.fromHour}
                      onChange={(event) =>
                        updateHourField(
                          'morning',
                          'fromHour',
                          Number(event.target.value),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                    />
                  </label>
                  <label className="text-xs text-slate-500">
                    Hasta
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={schedule.morning.toHour}
                      onChange={(event) =>
                        updateHourField(
                          'morning',
                          'toHour',
                          Number(event.target.value),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                    />
                  </label>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">Horario Tarde</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label className="text-xs text-slate-500">
                    Desde
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={schedule.afternoon.fromHour}
                      onChange={(event) =>
                        updateHourField(
                          'afternoon',
                          'fromHour',
                          Number(event.target.value),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                    />
                  </label>
                  <label className="text-xs text-slate-500">
                    Hasta
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={schedule.afternoon.toHour}
                      onChange={(event) =>
                        updateHourField(
                          'afternoon',
                          'toHour',
                          Number(event.target.value),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                    />
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
            <h3 className="border-b border-slate-200 pb-3 text-center text-lg font-semibold text-slate-900">
              Intervalos de tiempo por Paciente
            </h3>
            <label className="mt-4 block text-xs text-slate-500">
              Duracion (minutos)
              <input
                type="number"
                min={10}
                step={5}
                value={schedule.appointmentDurationMinutes}
                onChange={(event) =>
                  setSchedule({
                    ...schedule,
                    appointmentDurationMinutes: Number(event.target.value),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>

            <button
              type="button"
              onClick={() => void applySchedule()}
              disabled={isSaving}
              className="mt-4 w-full rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
            >
              {isSaving ? 'Aplicando...' : 'Aplicar'}
            </button>

            {savedMessage ? (
              <p className="mt-3 text-center text-xs font-medium text-emerald-600">
                {savedMessage}
              </p>
            ) : null}
          </section>
        </aside>
      </div>
    </section>
  )
}
