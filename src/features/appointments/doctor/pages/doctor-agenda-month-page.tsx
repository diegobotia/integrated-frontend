import { useEffect, useMemo, useState } from 'react'
import { DoctorPageHeader } from '@/features/appointments/doctor/components/doctor-page-header'
import { MonthAgendaCalendar } from '@/features/appointments/doctor/components/month-agenda-calendar'
import { UpcomingAppointmentsPanel } from '@/features/appointments/doctor/components/upcoming-appointments-panel'
import { mockDoctorService } from '@/features/appointments/services/adapters/mock/doctor-service.mock'
import type { AgendaDay, MonthDaySummary } from '@/features/appointments/types/domain'

type AgendaAppointment =
  | AgendaDay['appointments'][number]
  | AgendaDay['therapyAppointments'][number]

export function DoctorAgendaMonthPage() {
  const [selectedMonth, setSelectedMonth] = useState('2026-11')
  const [selectedDate, setSelectedDate] = useState('2026-11-01')
  const [summary, setSummary] = useState<MonthDaySummary[]>([])
  const [upcoming, setUpcoming] = useState<AgendaAppointment[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadMonthData = async () => {
      const [monthSummary, upcomingAppointments] = await Promise.all([
        mockDoctorService.getAgendaMonth(),
        mockDoctorService.getUpcomingAppointments(),
      ])
      setSummary(monthSummary)
      setUpcoming(upcomingAppointments)
      setIsLoading(false)
    }

    void loadMonthData()
  }, [])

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
          <select
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="2026-11">Noviembre 2026</option>
            <option value="2026-12">Diciembre 2026</option>
          </select>
        }
      />

      {isLoading ? (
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
