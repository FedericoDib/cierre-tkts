export interface TicketFacturacion {
  id: number
  subject: string
  status: string
  assignee: string
  startDate: string | null
  dueDate: string | null
  client: string
  product: string
  estimatedHours: number
  consumedHours: number
  billableHours: number
  sinEstimacion: boolean
  esIncidencia: boolean
  billable: string
  category: string
}

export interface ColaboradorData {
  name: string
  ticketCount: number
  estimatedHours: number
  consumedHours: number
  billableHours: number
  sinEstimacionCount: number
  billableCount: number
  tickets: TicketFacturacion[]
}

export interface ApiResponse {
  month: string
  period: {
    from: string
    to: string
  }
  summary: {
    totalTickets: number
    totalEstimatedHours: number
    totalConsumedHours: number
    totalBillableHours: number
    totalSinEstimacion: number
    totalBillable: number
    collaboratorsCount: number
  }
  collaborators: ColaboradorData[]
  ticketsWithoutDueDate: number
}
