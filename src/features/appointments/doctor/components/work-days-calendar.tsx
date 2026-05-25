import { formatIsoDate, getMonthGrid, isSameMonth } from '@/features/appointments/utils/date'

const WEEKDAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']

interface WorkDaysCalendarProps {
  month: string
  highlightedDates: string[]
  slotCountByDate?: Record<string, number>
  slotLabelByDate?: Record<string, string>
  title?: string
}

export function WorkDaysCalendar({
  month,
  highlightedDates,
  slotCountByDate = {},
  slotLabelByDate = {},
  title = 'Calendario visual de plantillas y disponibilidad',
}: WorkDaysCalendarProps) {
  const grid = getMonthGrid(month)
  const highlightedSet = new Set(
    highlightedDates.map((highlightedDate) => highlightedDate.trim()),
  )

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-6">
      <p className="mb-3 text-sm font-medium text-slate-700">
        {title}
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
          const isHighlighted = highlightedSet.has(iso)
          const slotCount = slotCountByDate[iso] ?? 0
          const slotLabel = slotLabelByDate[iso]

          return (
            <div
              key={iso}
              className={[
                'h-20 rounded-lg border px-2 py-1 text-left text-xs font-semibold transition',
                sameMonth
                  ? isHighlighted
                    ? 'border-brand-500 bg-brand-100 text-brand-900'
                    : 'border-slate-200 bg-white text-slate-500'
                  : 'cursor-default border-slate-100 bg-slate-50 text-slate-300',
              ].join(' ')}
            >
              <p>{day.getDate()}</p>
              {sameMonth && isHighlighted ? (
                <div className="mt-1 space-y-0.5">
                  <p className="text-[10px] font-medium text-brand-800">
                    {slotCount} espacios
                  </p>
                  {slotLabel ? (
                    <p className="truncate text-[10px] text-brand-700">{slotLabel}</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
