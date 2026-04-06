'use client'

import { format, addMonths, subMonths, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface MonthSelectorProps {
  month: string  // YYYY-MM
  onChange: (month: string) => void
  disabled?: boolean
}

function toDate(month: string): Date {
  const [year, mon] = month.split('-')
  return new Date(parseInt(year), parseInt(mon) - 1, 1)
}

function fromDate(d: Date): string {
  return format(d, 'yyyy-MM')
}

function displayLabel(month: string): string {
  const d = toDate(month)
  const label = format(d, 'MMMM yyyy', { locale: es })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function MonthSelector({ month, onChange, disabled }: MonthSelectorProps) {
  const current = toDate(month)

  function prev() {
    onChange(fromDate(subMonths(current, 1)))
  }

  function next() {
    onChange(fromDate(addMonths(current, 1)))
  }

  return (
    <div className="flex items-center gap-1 bg-card border border-border rounded-lg px-1 py-1">
      <button
        onClick={prev}
        disabled={disabled}
        className="p-1.5 rounded-md text-muted hover:text-text hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Mes anterior"
      >
        <ChevronLeft size={16} />
      </button>
      <span className="min-w-[130px] text-center text-sm font-medium text-text px-2">
        {displayLabel(month)}
      </span>
      <button
        onClick={next}
        disabled={disabled}
        className="p-1.5 rounded-md text-muted hover:text-text hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Mes siguiente"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
