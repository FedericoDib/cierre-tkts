'use client'

import { useState } from 'react'
import { ChevronRight, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react'
import { ColaboradorData } from '@/lib/types'
import { TicketsTable } from './TicketsTable'

interface ColaboradorCardProps {
  colaborador: ColaboradorData
  redmineBaseUrl: string
}

export function ColaboradorCard({ colaborador, redmineBaseUrl }: ColaboradorCardProps) {
  const [isOpen, setIsOpen] = useState(false)

  const hasMissingDates = colaborador.tickets.some((t) => !t.dueDate)
  const hoursOver = colaborador.consumedHours > colaborador.estimatedHours && colaborador.estimatedHours > 0
  const sinEstimacionCount = colaborador.sinEstimacionCount

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Collapsed header — always visible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-surface/50 transition-colors text-left"
        aria-expanded={isOpen}
      >
        {/* Chevron */}
        <ChevronRight
          size={16}
          className={`text-muted transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-90' : ''}`}
        />

        {/* Name */}
        <span className="font-semibold text-text flex-1 min-w-0 truncate">
          {colaborador.name}
        </span>

        {/* Stats */}
        <div className="hidden sm:flex items-center gap-5 text-sm shrink-0">
          <span className="text-muted">
            <span className="font-mono text-text">{colaborador.ticketCount}</span>
            {' '}ticket{colaborador.ticketCount !== 1 ? 's' : ''}
          </span>
          <span className="text-muted">
            <span className={`font-mono ${hoursOver ? 'text-red' : 'text-text'}`}>
              {colaborador.estimatedHours.toFixed(1)}h
            </span>
            {' '}est.
          </span>
          <span className="text-muted">
            <span className={`font-mono ${hoursOver ? 'text-red' : 'text-text'}`}>
              {colaborador.consumedHours.toFixed(1)}h
            </span>
            {' '}real
          </span>
          <span className="text-muted">
            <span className="font-mono text-blue">{colaborador.billableHours.toFixed(1)}h</span>
            {' '}a facturar
          </span>
          <span className="text-muted">
            <span className="font-mono text-green">{colaborador.billableCount}</span>
            {' '}facturables
          </span>
        </div>

        {/* Mobile stats */}
        <div className="flex sm:hidden items-center gap-2 text-xs text-muted shrink-0">
          <span className="font-mono text-text">{colaborador.ticketCount}</span>t ·{' '}
          <span className={`font-mono ${hoursOver ? 'text-red' : 'text-text'}`}>
            {colaborador.estimatedHours.toFixed(1)}h
          </span>
        </div>

        {/* Sin estimación badge */}
        {sinEstimacionCount > 0 && (
          <span className="shrink-0 flex items-center gap-1 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/30 rounded-full px-2.5 py-0.5">
            <AlertTriangle size={12} />
            {sinEstimacionCount} sin estimación
          </span>
        )}

        {/* Status chip */}
        {hasMissingDates ? (
          <span className="shrink-0 flex items-center gap-1 text-xs text-red bg-red/10 border border-red/30 rounded-full px-2.5 py-0.5">
            <AlertCircle size={12} />
            Sin fecha
          </span>
        ) : (
          <span className="shrink-0 flex items-center gap-1 text-xs text-green bg-green/10 border border-green/30 rounded-full px-2.5 py-0.5">
            <CheckCircle2 size={12} />
            OK
          </span>
        )}
      </button>

      {/* Expanded content */}
      <div className={`collapse-content ${isOpen ? 'open' : 'closed'}`}>
        <div className="border-t border-border">
          <TicketsTable tickets={colaborador.tickets} redmineBaseUrl={redmineBaseUrl} />
        </div>
      </div>
    </div>
  )
}
