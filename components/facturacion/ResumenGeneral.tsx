'use client'

import { Ticket, CheckCircle, Clock, TrendingUp, DollarSign, AlertTriangle } from 'lucide-react'

interface Summary {
  totalTickets: number
  totalEstimatedHours: number
  totalConsumedHours: number
  totalBillableHours: number
  totalSinEstimacion: number
  totalBillable: number
  collaboratorsCount: number
}

interface ResumenGeneralProps {
  summary?: Summary
  isLoading?: boolean
}

function SinEstimacionBanner({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 flex items-center gap-3 mt-4">
      <AlertTriangle size={15} className="text-amber-400 shrink-0" />
      <p className="text-amber-400 text-sm">
        <span className="font-semibold">{count} ticket{count !== 1 ? 's' : ''}</span>
        {' '}no tienen horas estimadas — se muestra el tiempo dedicado como referencia.
      </p>
    </div>
  )
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  valueColor,
}: {
  icon: React.ElementType
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  valueColor?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-muted">
        <Icon size={15} />
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-3xl font-bold font-mono ${valueColor ?? 'text-text'}`}>{value}</div>
      {sub && <div className="text-muted text-xs">{sub}</div>}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 animate-pulse">
      <div className="h-3 w-24 bg-surface rounded mb-4" />
      <div className="h-8 w-16 bg-surface rounded mb-3" />
      <div className="h-3 w-32 bg-surface rounded" />
    </div>
  )
}

export function ResumenGeneral({ summary, isLoading }: ResumenGeneralProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (!summary) return null

  const billablePercent =
    summary.totalTickets > 0
      ? Math.round((summary.totalBillable / summary.totalTickets) * 100)
      : 0

  const hoursOver = summary.totalConsumedHours > summary.totalEstimatedHours

  return (
    <>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <KpiCard
        icon={Ticket}
        label="Total tickets"
        value={summary.totalTickets}
        sub={`${summary.collaboratorsCount} colaborador${summary.collaboratorsCount !== 1 ? 'es' : ''}`}
      />
      <KpiCard
        icon={CheckCircle}
        label="Facturables"
        value={summary.totalBillable}
        sub={`${billablePercent}% del total`}
        valueColor="text-green"
      />
      <KpiCard
        icon={Clock}
        label="Horas estimadas"
        value={`${summary.totalEstimatedHours}h`}
        sub="Total presupuestado"
      />
      <KpiCard
        icon={TrendingUp}
        label="Horas consumidas"
        value={`${summary.totalConsumedHours}h`}
        sub={
          hoursOver
            ? <span className="text-red">Supera lo estimado</span>
            : <span className="text-green">Dentro del presupuesto</span>
        }
        valueColor={hoursOver ? 'text-red' : 'text-text'}
      />
      <KpiCard
        icon={DollarSign}
        label="Total a facturar"
        value={`${summary.totalBillableHours}h`}
        sub="Horas a facturar"
        valueColor="text-blue"
      />
    </div>
    <SinEstimacionBanner count={summary.totalSinEstimacion} />
    </>
  )
}
