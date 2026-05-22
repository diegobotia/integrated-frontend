import { formatIsoDate, getMonthGrid, isSameMonth } from '@/features/appointments/utils/date'

const WEEKDAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']

interface WorkDaysCalendarProps {
  month: string
  selectedDates: string[]
  onToggleDate: (dateIso: string) => void
}

export function WorkDaysCalendar({
  month,
  selectedDates,
  onToggleDate,
}: WorkDaysCalendarProps) {
  const grid = getMonthGrid(month)
  const selectedSet = new Set(selectedDates.map((selectedDate) => selectedDate.trim()))

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
      <p className="mb-3 text-sm font-medium text-slate-700">
        Selecciona los dias que trabajas
      </p>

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
          const iso = formatIsoDate(day)
          const sameMonth = isSameMonth(day, month)
          const isSelected = selectedSet.has(iso)

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onToggleDate(iso)}
              disabled={!sameMonth}
              aria-pressed={isSelected}
              className={[
                'h-16 rounded-lg border text-left text-xs font-semibold transition',
                sameMonth
                  ? isSelected
                    ? 'border-brand-500 bg-brand-100 px-2 py-1 text-brand-900'
                    : 'border-slate-200 bg-white px-2 py-1 hover:border-brand-300'
                  : 'cursor-default border-slate-100 bg-slate-50 px-2 py-1 text-slate-300 disabled:pointer-events-none',
              ].join(' ')}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
