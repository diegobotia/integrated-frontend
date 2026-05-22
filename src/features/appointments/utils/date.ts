const WEEK_START_INDEX = 1

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function toMonthLabel(monthIso: string): string {
  const [year, month] = monthIso.split('-').map(Number)
  const date = new Date(year, month - 1, 1)
  return date.toLocaleString('es-CO', { month: 'long', year: 'numeric' })
}

export function getMonthGrid(monthIso: string): Date[] {
  const [year, month] = monthIso.split('-').map(Number)
  const firstDay = new Date(year, month - 1, 1)
  const firstWeekday = (firstDay.getDay() + 7 - WEEK_START_INDEX) % 7
  const gridStart = new Date(year, month - 1, 1 - firstWeekday)

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart)
    day.setDate(gridStart.getDate() + index)
    return day
  })
}

export function isSameMonth(date: Date, monthIso: string): boolean {
  const [year, month] = monthIso.split('-').map(Number)
  return date.getFullYear() === year && date.getMonth() + 1 === month
}
