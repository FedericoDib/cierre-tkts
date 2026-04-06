'use client'

import { useState } from 'react'
import { format, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import { AlertTriangle } from 'lucide-react'
import { useTickets } from '@/hooks/useTickets'
import { MonthSelector } from '@/components/facturacion/MonthSelector'
import { ResumenGeneral } from '@/components/facturacion/ResumenGeneral'
import { ColaboradorCard } from '@/components/facturacion/ColaboradorCard'
import { ExportButton } from '@/components/facturacion/ExportButton'
import { GraficosColaboradores } from '@/components/facturacion/GraficosColaboradores'

function getDefaultMonth(): string {
  return format(subMonths(new Date(), 1), 'yyyy-MM')
}

export default function FacturacionPage() {
  const [month, setMonth] = useState<string>(getDefaultMonth)
  const { data, isLoading, isError, error } = useTickets(month)

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="border-b border-border bg-surface sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-blue flex items-center justify-center">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <div>
              <h1 className="text-text font-semibold text-lg leading-tight">Panel de Facturación</h1>
              <p className="text-muted text-xs">DESOL · Redmine</p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <MonthSelector month={month} onChange={setMonth} disabled={isLoading} />
            {data && (
              <ExportButton
                collaborators={data.collaborators}
                month={data.month}
                period={data.period}
              />
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Error state */}
        {isError && (
          <div className="rounded-lg border border-red/30 bg-red/10 p-4 flex items-start gap-3">
            <AlertTriangle className="text-red mt-0.5 shrink-0" size={18} />
            <div>
              <p className="text-red font-medium">Error al cargar los tickets</p>
              <p className="text-muted text-sm mt-1">{error?.message}</p>
            </div>
          </div>
        )}

        {/* Warning: tickets without due date */}
        {data && data.ticketsWithoutDueDate > 0 && (
          <div className="rounded-lg border border-amber/30 bg-amber/10 p-4 flex items-start gap-3">
            <AlertTriangle className="text-amber mt-0.5 shrink-0" size={18} />
            <p className="text-amber text-sm">
              <span className="font-semibold">{data.ticketsWithoutDueDate} ticket{data.ticketsWithoutDueDate !== 1 ? 's' : ''}</span>
              {' '}no tienen fecha de fin y no se incluyen en el período.
            </p>
          </div>
        )}

        {/* KPI Summary */}
        <ResumenGeneral summary={data?.summary} isLoading={isLoading} />

        {/* Charts */}
        {!isLoading && data && data.collaborators.length > 0 && (
          <GraficosColaboradores collaborators={data.collaborators} />
        )}

        {/* Collaborator cards */}
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card h-16 animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && data && data.collaborators.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <p className="text-muted text-lg">
              No se encontraron tickets con fecha de fin en{' '}
              <span className="text-text font-medium">{formatMonthDisplay(month)}</span>
            </p>
          </div>
        )}

        {!isLoading && data && data.collaborators.length > 0 && (
          <div className="space-y-3">
            {data.collaborators.map((col) => (
              <ColaboradorCard key={col.name} colaborador={col} redmineBaseUrl={process.env.NEXT_PUBLIC_REDMINE_BASE_URL ?? ''} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function formatMonthDisplay(month: string): string {
  try {
    const [year, mon] = month.split('-')
    const d = new Date(parseInt(year), parseInt(mon) - 1, 1)
    const label = format(d, 'MMMM yyyy', { locale: es })
    return label.charAt(0).toUpperCase() + label.slice(1)
  } catch {
    return month
  }
}
