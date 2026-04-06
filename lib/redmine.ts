import { TicketFacturacion } from './types'

// Allow self-signed certificate on Redmine server (port 8443)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

const BASE_URL = process.env.REDMINE_BASE_URL!
const API_KEY = process.env.REDMINE_API_KEY!
const QUERY_ID = process.env.REDMINE_QUERY_ID ?? '29'

export function getCustomField(issue: any, fieldName: string): string {
  const field = issue.custom_fields?.find((f: any) => f.name === fieldName)
  if (!field || !field.value) return ''
  if (Array.isArray(field.value)) return field.value[0] ?? ''
  return field.value
}

export function getCustomFieldNumber(issue: any, fieldName: string): number {
  const val = getCustomField(issue, fieldName)
  return val ? parseFloat(val) : 0
}

function getEstimatedHours(issue: any): { value: number; sinEstimacion: boolean } {
  const horaPresupuestada = getCustomFieldNumber(issue, 'Hora Presupuestada')
  if (horaPresupuestada > 0) return { value: horaPresupuestada, sinEstimacion: false }

  const tiempoEstimado = getCustomFieldNumber(issue, 'Tiempo Estimado')
  if (tiempoEstimado > 0) return { value: tiempoEstimado, sinEstimacion: false }

  if ((issue.estimated_hours ?? 0) > 0) return { value: issue.estimated_hours, sinEstimacion: false }

  // Sin ninguna estimación — usar spent_hours como referencia
  const spentHours = issue.spent_hours ?? 0
  return { value: spentHours, sinEstimacion: spentHours > 0 }
}

async function fetchPage(offset: number): Promise<{ issues: any[]; totalCount: number }> {
  const url = `${BASE_URL}/issues.json?query_id=${QUERY_ID}&status_id=*&limit=100&offset=${offset}`
  const res = await fetch(url, {
    headers: { 'X-Redmine-API-Key': API_KEY },
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`Redmine API error: ${res.status} ${res.statusText}`)
  }
  const data = await res.json()
  return { issues: data.issues ?? [], totalCount: data.total_count ?? 0 }
}

export async function fetchAllIssues(): Promise<any[]> {
  const allIssues: any[] = []
  let offset = 0
  let totalCount = Infinity

  while (offset < totalCount) {
    const { issues, totalCount: total } = await fetchPage(offset)
    totalCount = total
    allIssues.push(...issues)
    offset += issues.length
    if (issues.length === 0) break
  }

  return allIssues
}

export function mapIssueToTicket(issue: any): TicketFacturacion {
  const estimated = getEstimatedHours(issue)
  const categoria = getCustomField(issue, 'Categoría Proyecto')
  const esIncidencia = categoria === 'Incidencia'

  return {
    id: issue.id,
    subject: issue.subject ?? '',
    status: issue.status?.name ?? '',
    assignee: issue.assigned_to?.name ?? 'Sin asignar',
    startDate: issue.start_date ?? null,
    dueDate: issue.due_date ?? null,
    client: getCustomField(issue, 'Cliente'),
    product: getCustomField(issue, 'Producto'),
    estimatedHours: esIncidencia ? 0 : estimated.value,
    consumedHours: issue.spent_hours ?? 0,
    billableHours: esIncidencia ? 0 : getCustomFieldNumber(issue, 'Hora a Facturar'),
    sinEstimacion: esIncidencia ? false : estimated.sinEstimacion,
    esIncidencia,
    billable: esIncidencia ? 'NO' : getCustomField(issue, 'Facturable'),
    category: issue.tracker?.name ?? '',
  }
}
