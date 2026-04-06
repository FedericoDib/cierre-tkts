'use client'

import { TicketFacturacion } from '@/lib/types'
import { ExternalLink, AlertTriangle } from 'lucide-react'

interface TicketsTableProps {
  tickets: TicketFacturacion[]
  redmineBaseUrl: string
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str
  return str.slice(0, max) + '…'
}

function BillableChip({ value }: { value: string }) {
  const isSi = value?.toUpperCase() === 'SI'
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
        isSi
          ? 'bg-green/15 text-green border border-green/30'
          : 'bg-surface text-muted border border-border'
      }`}
    >
      {isSi ? 'SI' : 'NO'}
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-surface border border-border text-muted">
      {status || '—'}
    </span>
  )
}

export function TicketsTable({ tickets, redmineBaseUrl }: TicketsTableProps) {
  if (tickets.length === 0) {
    return <p className="text-muted text-sm p-4">No hay tickets para mostrar.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border">
            {['#', 'Ticket', 'Cliente', 'Producto', 'Categoría', 'Fin', 'Est.', 'Real', 'A Facturar', 'Facturable', 'Estado'].map(
              (col) => (
                <th
                  key={col}
                  className="py-2 px-3 text-center text-xs font-semibold text-muted uppercase tracking-wider whitespace-nowrap"
                >
                  {col}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => {
            const isBillable = t.billable?.toUpperCase() === 'SI'
            const rowClass = isBillable
              ? 'border-b border-border/50 bg-green/5 hover:bg-green/10 transition-colors'
              : 'border-b border-border/50 hover:bg-surface/50 transition-colors'
            const textClass = isBillable ? 'text-text' : 'text-muted'

            return (
              <tr key={t.id} className={rowClass}>
                {/* ID */}
                <td className="py-2 px-3 whitespace-nowrap">
                  <a
                    href={`${redmineBaseUrl}/issues/${t.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue hover:underline flex items-center gap-1 font-mono text-xs"
                  >
                    #{t.id}
                    <ExternalLink size={10} />
                  </a>
                </td>
                {/* Subject */}
                <td className="py-2 px-3 max-w-[220px]">
                  <span
                    title={t.subject}
                    className={`${textClass} leading-snug`}
                  >
                    {truncate(t.subject, 45)}
                  </span>
                </td>
                {/* Cliente */}
                <td className={`py-2 px-3 whitespace-nowrap ${textClass}`}>{t.client || '—'}</td>
                {/* Producto */}
                <td className={`py-2 px-3 whitespace-nowrap ${textClass}`}>{t.product || '—'}</td>
                {/* Categoría */}
                <td className="py-2 px-3 whitespace-nowrap">
                  {t.esIncidencia ? (
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium"
                      style={{ background: '#2b2f48', color: '#656a8a' }}
                    >
                      Incidencia
                    </span>
                  ) : (
                    <span className={textClass}>{t.category || '—'}</span>
                  )}
                </td>
                {/* Inicio
                <td className={`py-2 px-3 whitespace-nowrap font-mono text-xs ${textClass}`}>
                  {formatDate(t.startDate)}
                </td>*/}
                {/* Fin */}
                <td className={`py-2 px-3 whitespace-nowrap font-mono text-xs ${textClass}`}>
                  {formatDate(t.dueDate)}
                </td>
                {/* Est. */}
                <td className="py-2 px-3 whitespace-nowrap font-mono text-xs text-right">
                  {t.esIncidencia ? (
                    <span className="text-muted">—</span>
                  ) : t.sinEstimacion ? (
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <span
                        title="Sin estimación cargada. Se usa el tiempo dedicado como referencia."
                        className="cursor-help"
                      >
                        <AlertTriangle size={11} />
                      </span>
                      {t.estimatedHours.toFixed(1)}h
                    </span>
                  ) : (
                    <span className={textClass}>{t.estimatedHours.toFixed(1)}h</span>
                  )}
                </td>
                {/* Real */}
                <td
                  className={`py-2 px-3 whitespace-nowrap font-mono text-xs text-right ${
                    t.consumedHours > t.estimatedHours && t.estimatedHours > 0
                      ? 'text-red'
                      : textClass
                  }`}
                >
                  {t.consumedHours.toFixed(1)}h
                </td>
                {/* A Facturar */}
                <td className={`py-2 px-3 whitespace-nowrap font-mono text-xs text-right ${textClass}`}>
                  {t.billableHours > 0 ? `${t.billableHours.toFixed(1)}h` : '—'}
                </td>
                {/* Facturable */}
                <td className="py-2 px-3 whitespace-nowrap">
                  <BillableChip value={t.billable} />
                </td>
                {/* Estado */}
                <td className="py-2 px-3 whitespace-nowrap">
                  <StatusBadge status={t.status} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
