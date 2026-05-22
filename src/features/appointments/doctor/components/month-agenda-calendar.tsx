import type { MonthDaySummary } from '@/features/appointments/types/domain'
import { formatIsoDate, getMonthGrid, isSameMonth } from '@/features/appointments/utils/date'

const WEEKDAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']
const MAX_APPOINTMENTS_PER_DAY = 15

interface MonthAgendaCalendarProps {
  month: string
  selectedDate: string
  summaryByDate: MonthDaySummary[]
  onSelect: (dateIso: string) => void
}

export function MonthAgendaCalendar({
  month,
  selectedDate,
  summaryByDate,
  onSelect,
}: MonthAgendaCalendarProps) {
  const grid = getMonthGrid(month)
  const map = new Map(summaryByDate.map((day) => [day.date, day]))

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
      <div className="mb-3 grid grid-cols-7 gap-2">
        {WEEKDAYS.map((dayName) => (
          <span
            key={dayName}
            className="text-center text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            {dayName}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {grid.map((day) => {
          const isoDate = formatIsoDate(day)
          const daySummary = map.get(isoDate)
          const totalAppointments = daySummary?.totalAppointments ?? 0
          const sameMonth = isSameMonth(day, month)
          const isSelected = isoDate === selectedDate
          const appointmentBadgeClass =
            totalAppointments === 0
              ? 'bg-slate-300 text-slate-700'
              : totalAppointments >= MAX_APPOINTMENTS_PER_DAY
                ? 'bg-red-500 text-white'
                : 'bg-emerald-500 text-white'

          return (
            <button
              key={isoDate}
              type="button"
              onClick={() => onSelect(isoDate)}
              className={[
                'h-24 rounded-lg border p-2 text-left transition',
                sameMonth
                  ? 'border-slate-200 bg-white hover:border-brand-200'
                  : 'border-slate-100 bg-slate-50 text-slate-300',
                isSelected ? 'border-brand-500 ring-2 ring-brand-100' : '',
              ].join(' ')}
            >
              <p className="text-xs font-semibold">{day.getDate()}</p>
              {sameMonth ? (
                <div className="mt-6">
                  <span
                    className={`inline-flex min-w-11 justify-center rounded-md px-2 py-0.5 text-xs font-semibold ${appointmentBadgeClass}`}
                  >
                    {totalAppointments}
                  </span>
                </div>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
