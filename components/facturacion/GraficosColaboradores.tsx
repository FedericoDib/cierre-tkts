'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
  LabelList,
} from 'recharts'
import { ColaboradorData } from '@/lib/types'

const COLORS = {
  estimadas: '#5b8def',
  dedicado: '#2dd68b',
  facturar: '#fbb040',
  grid: '#252840',
  axis: '#656a8a',
}

interface Props {
  collaborators: ColaboradorData[]
}

function ticketBarColor(billableCount: number, ticketCount: number): string {
  if (ticketCount === 0) return COLORS.axis
  const ratio = billableCount / ticketCount
  if (ratio >= 0.8) return COLORS.dedicado
  if (ratio >= 0.5) return COLORS.facturar
  return '#ef4444'
}

// Shorten long names for Y axis
function shortName(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return name
  // "Juan Pérez García" → "Juan P."
  return `${parts[0]} ${parts[1][0]}.`
}

interface HorasTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

function HorasTooltip({ active, payload, label }: HorasTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-text mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mb-0.5">
          <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: p.fill }} />
          <span className="text-muted">{p.name}:</span>
          <span className="font-mono text-text">{p.value}h</span>
        </div>
      ))}
    </div>
  )
}

interface TicketsTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

function TicketsTooltip({ active, payload, label }: TicketsTooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-text mb-1.5">{label}</p>
      <div className="flex items-center gap-2 mb-0.5">
        <span className="text-muted">Total:</span>
        <span className="font-mono text-text">{d.ticketCount}</span>
      </div>
      <div className="flex items-center gap-2 mb-0.5">
        <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: COLORS.dedicado }} />
        <span className="text-muted">Facturables:</span>
        <span className="font-mono text-text">{d.billableCount}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-sm shrink-0 bg-[#ef4444]" />
        <span className="text-muted">No facturables:</span>
        <span className="font-mono text-text">{d.ticketCount - d.billableCount}</span>
      </div>
    </div>
  )
}

export function GraficosColaboradores({ collaborators }: Props) {
  if (collaborators.length === 0) return null

  // Sort by estimatedHours desc for horas chart
  const horasData = [...collaborators]
    .sort((a, b) => b.estimatedHours - a.estimatedHours)
    .map((c) => ({
      name: shortName(c.name),
      Estimadas: c.estimatedHours,
      'Tiempo dedicado': c.consumedHours,
      'A facturar': c.billableHours,
    }))

  // Sort by ticketCount desc for tickets chart
  const ticketsData = [...collaborators]
    .sort((a, b) => b.ticketCount - a.ticketCount)
    .map((c) => ({
      name: shortName(c.name),
      ticketCount: c.ticketCount,
      billableCount: c.billableCount,
    }))

  const chartHeight = Math.max(collaborators.length * 50 + 80, 250)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Gráfico 1: Horas por colaborador */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-text mb-4">Horas por colaborador</h3>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={horasData}
            layout="vertical"
            margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
            barCategoryGap="20%"
            barGap={2}
          >
            <CartesianGrid horizontal={false} stroke={COLORS.grid} />
            <XAxis
              type="number"
              tick={{ fill: COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={70}
              tick={{ fill: COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<HorasTooltip />} cursor={{ fill: COLORS.grid }} />
            <Bar dataKey="Estimadas" fill={COLORS.estimadas} radius={[0, 3, 3, 0]}>
              <LabelList
                dataKey="Estimadas"
                position="right"
                formatter={(v: number) => (v > 0 ? `${v}h` : '')}
                style={{ fill: COLORS.axis, fontSize: 10 }}
              />
            </Bar>
            <Bar dataKey="Tiempo dedicado" fill={COLORS.dedicado} radius={[0, 3, 3, 0]}>
              <LabelList
                dataKey="Tiempo dedicado"
                position="right"
                formatter={(v: number) => (v > 0 ? `${v}h` : '')}
                style={{ fill: COLORS.axis, fontSize: 10 }}
              />
            </Bar>
            <Bar dataKey="A facturar" fill={COLORS.facturar} radius={[0, 3, 3, 0]}>
              <LabelList
                dataKey="A facturar"
                position="right"
                formatter={(v: number) => (v > 0 ? `${v}h` : '')}
                style={{ fill: COLORS.axis, fontSize: 10 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Leyenda custom */}
        <div className="flex items-center gap-5 mt-4 justify-center flex-wrap">
          {[
            { color: COLORS.estimadas, label: 'Estimadas' },
            { color: COLORS.dedicado, label: 'Tiempo dedicado' },
            { color: COLORS.facturar, label: 'A facturar' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-muted">
              <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Gráfico 2: Tickets por colaborador */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-text mb-4">Tickets por colaborador</h3>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={ticketsData}
            layout="vertical"
            margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
            barCategoryGap="30%"
          >
            <CartesianGrid horizontal={false} stroke={COLORS.grid} />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fill: COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={70}
              tick={{ fill: COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<TicketsTooltip />} cursor={{ fill: COLORS.grid }} />
            <Bar dataKey="ticketCount" radius={[0, 3, 3, 0]}>
              {ticketsData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={ticketBarColor(entry.billableCount, entry.ticketCount)}
                />
              ))}
              <LabelList
                dataKey="ticketCount"
                position="right"
                style={{ fill: COLORS.axis, fontSize: 10 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Leyenda custom */}
        <div className="flex items-center gap-5 mt-4 justify-center flex-wrap">
          {[
            { color: COLORS.dedicado, label: '≥ 80% facturables' },
            { color: COLORS.facturar, label: '50–79% facturables' },
            { color: '#ef4444', label: '< 50% facturables' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-muted">
              <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
