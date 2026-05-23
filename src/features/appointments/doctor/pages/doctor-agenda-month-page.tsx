import { useEffect, useMemo, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { MonthAgendaCalendar } from '@/features/appointments/doctor/components/month-agenda-calendar'
import { UpcomingAppointmentsPanel } from '@/features/appointments/doctor/components/upcoming-appointments-panel'
import { useDoctorScheduleStore } from '@/features/appointments/doctor/store/use-doctor-schedule-store'
import { toMonthLabel } from '@/features/appointments/utils/date'
import type {
  AgendaDay,
  Appointment,
  MonthDaySummary,
} from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

function toMonthRange(monthIso: string): { from: string; to: string } {
  const [year, month] = monthIso.split('-').map(Number)
  const fromDate = new Date(year, month - 1, 1)
  const toDate = new Date(year, month, 0)
  const toIsoDate = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return { from: toIsoDate(fromDate), to: toIsoDate(toDate) }
}

function toAgendaAppointment(input: {
  id: string
  doctorId: string
  patientId: string
  appointmentDate: string
  appointmentTime: string
  durationMinutes: number
  appointmentType: string
  status: string
}): Appointment {
  const [hour, minute] = input.appointmentTime.split(':').map(Number)
  const start = new Date(2000, 0, 1, hour, minute, 0)
  const end = new Date(start)
  end.setMinutes(end.getMinutes() + input.durationMinutes)

  return {
    id: input.id,
    doctorId: input.doctorId,
    patient: {
      id: input.patientId,
      fullName: `Paciente ${input.patientId.slice(0, 8)}`,
      document: input.patientId,
    },
    date: input.appointmentDate,
    startTime: `${String(start.getHours()).padStart(2, '0')}:${String(
      start.getMinutes(),
    ).padStart(2, '0')}`,
    endTime: `${String(end.getHours()).padStart(2, '0')}:${String(
      end.getMinutes(),
    ).padStart(2, '0')}`,
    appointmentType: input.appointmentType,
    status: input.status as Appointment['status'],
  }
}

function toMonthSummary(appointments: Appointment[]): MonthDaySummary[] {
  const countByDate = appointments.reduce<Record<string, number>>((acc, appointment) => {
    acc[appointment.date] = (acc[appointment.date] ?? 0) + 1
    return acc
  }, {})
  return Object.entries(countByDate)
    .map(([date, totalAppointments]) => ({
      date,
      totalAppointments,
      highlightedAppointments: 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function DoctorAgendaMonthPage() {
  const now = useMemo(() => new Date(), [])
  const currentMonth = useMemo(
    () => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    [now],
  )
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)
  const [selectedDate, setSelectedDate] = useState(
    `${currentMonth}-${String(now.getDate()).padStart(2, '0')}`,
  )
  const [sedeId, setSedeId] = useState(1)
  const [summary, setSummary] = useState<MonthDaySummary[]>([])
  const [upcoming, setUpcoming] = useState<AgendaAppointment[]>([])
  const { loading, error, ownSchedule, loadOwnSchedule } = useDoctorScheduleStore()

  useEffect(() => {
    const range = toMonthRange(selectedMonth)
    if (selectedDate < range.from || selectedDate > range.to) {
      setSelectedDate(range.from)
    }
  }, [selectedDate, selectedMonth])

  useEffect(() => {
    const loadMonthData = async () => {
      const range = toMonthRange(selectedMonth)
      await loadOwnSchedule({
        sedeId,
        from: range.from,
        to: range.to,
      })
    }

    void loadMonthData()
  }, [loadOwnSchedule, selectedMonth, sedeId])

  useEffect(() => {
    const normalizedAppointments = (ownSchedule?.appointments ?? []).map((item) =>
      toAgendaAppointment({
        id: item.id,
        doctorId: item.doctorId,
        patientId: item.patientId,
        appointmentDate: item.appointmentDate,
        appointmentTime: item.appointmentTime,
        durationMinutes: item.durationMinutes,
        appointmentType: item.appointmentType,
        status: item.status,
      }),
    )
    setSummary(toMonthSummary(normalizedAppointments))
    setUpcoming(normalizedAppointments)
  }, [ownSchedule?.appointments])

  const upcomingForDay = useMemo(
    () => upcoming.filter((appointment) => appointment.date === selectedDate),
    [upcoming, selectedDate],
  )

  return (
    <section>
      <DoctorPageHeader
        title="Mi Agenda"
        showAgendaTabs
        rightSlot={
          <div className="flex items-end gap-2">
            <label className="text-xs text-slate-500">
              Mes
              <input
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
              />
            </label>
            <label className="text-xs text-slate-500">
              Sede ID
              <input
                type="number"
                min={1}
                value={sedeId}
                onChange={(event) => setSedeId(Number(event.target.value) || 1)}
                className="mt-1 w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
              />
            </label>
          </div>
        }
      />

      <p className="mb-3 text-xs text-slate-500">
        {toMonthLabel(selectedMonth)} - agenda propia por mes
      </p>

      {error ? (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Cargando calendario mensual...
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <MonthAgendaCalendar
            month={selectedMonth}
            selectedDate={selectedDate}
            summaryByDate={summary}
            onSelect={setSelectedDate}
          />
          <UpcomingAppointmentsPanel appointments={upcomingForDay} />
        </div>
      )}
    </section>
  )
}
