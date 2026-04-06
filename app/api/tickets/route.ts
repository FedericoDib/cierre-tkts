import { NextRequest, NextResponse } from 'next/server'
import { format, getDaysInMonth, parseISO, isWithinInterval } from 'date-fns'
import { fetchAllIssues, mapIssueToTicket } from '@/lib/redmine'
import { ColaboradorData, TicketFacturacion } from '@/lib/types'

function getPreviousMonth(): string {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  return format(d, 'yyyy-MM')
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const rawMonth = searchParams.get('month') ?? getPreviousMonth()

  // Validate format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(rawMonth)) {
    return NextResponse.json({ error: 'Formato de mes inválido. Use YYYY-MM.' }, { status: 400 })
  }

  const [yearStr, monStr] = rawMonth.split('-')
  const year = parseInt(yearStr)
  const month = parseInt(monStr) // 1-based

  if (month < 1 || month > 12) {
    return NextResponse.json({ error: 'Mes inválido.' }, { status: 400 })
  }

  const firstDay = `${yearStr}-${monStr}-01`
  const lastDayNum = getDaysInMonth(new Date(year, month - 1))
  const lastDay = `${yearStr}-${monStr}-${String(lastDayNum).padStart(2, '0')}`

  try {
    const allIssues = await fetchAllIssues()

    const ticketsInPeriod: TicketFacturacion[] = []
    let ticketsWithoutDueDate = 0

    for (const issue of allIssues) {
      const ticket = mapIssueToTicket(issue)
      if (!ticket.dueDate) {
        ticketsWithoutDueDate++
        continue
      }
      if (ticket.dueDate >= firstDay && ticket.dueDate <= lastDay) {
        ticketsInPeriod.push(ticket)
      }
    }

    // Group by assignee
    const colMap = new Map<string, ColaboradorData>()
    for (const ticket of ticketsInPeriod) {
      const name = ticket.assignee || 'Sin asignar'
      if (!colMap.has(name)) {
        colMap.set(name, {
          name,
          ticketCount: 0,
          estimatedHours: 0,
          consumedHours: 0,
          billableHours: 0,
          sinEstimacionCount: 0,
          billableCount: 0,
          tickets: [],
        })
      }
      const col = colMap.get(name)!
      col.ticketCount++
      col.estimatedHours += ticket.estimatedHours
      col.consumedHours += ticket.consumedHours
      col.billableHours += ticket.billableHours
      if (ticket.sinEstimacion) col.sinEstimacionCount++
      if (ticket.billable?.toUpperCase() === 'SI') col.billableCount++
      col.tickets.push(ticket)
    }

    // Sort tickets within each collaborator by dueDate desc
    for (const col of colMap.values()) {
      col.tickets.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return b.dueDate.localeCompare(a.dueDate)
      })
      col.estimatedHours = Math.round(col.estimatedHours * 10) / 10
      col.consumedHours = Math.round(col.consumedHours * 10) / 10
      col.billableHours = Math.round(col.billableHours * 10) / 10
    }

    // Sort collaborators by ticketCount desc
    const collaborators = Array.from(colMap.values()).sort(
      (a, b) => b.ticketCount - a.ticketCount
    )

    const totalEstimated = collaborators.reduce((s, c) => s + c.estimatedHours, 0)
    const totalConsumed = collaborators.reduce((s, c) => s + c.consumedHours, 0)
    const totalBillableHours = collaborators.reduce((s, c) => s + c.billableHours, 0)
    const totalSinEstimacion = collaborators.reduce((s, c) => s + c.sinEstimacionCount, 0)
    const totalBillable = collaborators.reduce((s, c) => s + c.billableCount, 0)

    return NextResponse.json({
      month: rawMonth,
      period: { from: firstDay, to: lastDay },
      summary: {
        totalTickets: ticketsInPeriod.length,
        totalEstimatedHours: Math.round(totalEstimated * 10) / 10,
        totalConsumedHours: Math.round(totalConsumed * 10) / 10,
        totalBillableHours: Math.round(totalBillableHours * 10) / 10,
        totalSinEstimacion,
        totalBillable,
        collaboratorsCount: collaborators.length,
      },
      collaborators,
      ticketsWithoutDueDate,
    })
  } catch (err: any) {
    console.error('[/api/tickets] Error:', err)
    return NextResponse.json(
      { error: err?.message ?? 'Error al conectar con Redmine' },
      { status: 500 }
    )
  }
}
