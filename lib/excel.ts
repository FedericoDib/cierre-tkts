import * as XLSX from 'xlsx'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ColaboradorData, TicketFacturacion } from './types'

function formatDateDisplay(dateStr: string | null): string {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy')
  } catch {
    return dateStr
  }
}

function monthLabel(month: string): string {
  try {
    const [year, mon] = month.split('-')
    const d = new Date(parseInt(year), parseInt(mon) - 1, 1)
    const label = format(d, 'MMMM yyyy', { locale: es })
    return label.charAt(0).toUpperCase() + label.slice(1)
  } catch {
    return month
  }
}

export function generateExcel(
  collaborators: ColaboradorData[],
  month: string,
  period: { from: string; to: string }
): Uint8Array {
  const wb = XLSX.utils.book_new()
  const label = monthLabel(month)
  const sheetName = `Tickets ${label}`.slice(0, 31) // Excel sheet name max 31 chars

  // Flatten all tickets sorted by collaborator (A-Z) then due_date desc
  const allRows: Array<TicketFacturacion & { colaborador: string }> = []
  const sorted = [...collaborators].sort((a, b) => a.name.localeCompare(b.name))
  for (const col of sorted) {
    const ticketsSorted = [...col.tickets].sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return b.dueDate.localeCompare(a.dueDate)
    })
    for (const t of ticketsSorted) {
      allRows.push({ ...t, colaborador: col.name })
    }
  }

  const headers = [
    'Colaborador',
    'ID Ticket',
    'Ticket',
    'Cliente',
    'Producto',
    'Categoría',
    'Fecha Inicio',
    'Fecha Fin',
    'Hs. Estimadas',
    'Hs. Consumidas',
    'Hs. a Facturar',
    'Facturable',
    'Estado',
  ]

  const dataRows = allRows.map((r) => [
    r.colaborador,
    r.id,
    r.subject,
    r.client,
    r.product,
    r.category,
    formatDateDisplay(r.startDate),
    formatDateDisplay(r.dueDate),
    r.sinEstimacion ? `${r.estimatedHours.toFixed(1)} *` : r.estimatedHours,
    r.consumedHours,
    r.billableHours,
    r.billable,
    r.status,
  ])

  // Totals row
  const totalEst = allRows.reduce((s, r) => s + r.estimatedHours, 0)
  const totalCon = allRows.reduce((s, r) => s + r.consumedHours, 0)
  const totalBillableHrs = allRows.reduce((s, r) => s + r.billableHours, 0)
  const totalsRow = [
    'TOTAL',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    Math.round(totalEst * 10) / 10,
    Math.round(totalCon * 10) / 10,
    Math.round(totalBillableHrs * 10) / 10,
    '',
    '',
  ]

  // Build sheet data: title row, period row, empty, headers, data, totals, optional footnote
  const periodText = `Del ${formatDateDisplay(period.from)} al ${formatDateDisplay(period.to)}`
  const hasSinEstimacion = allRows.some((r) => r.sinEstimacion)
  const footnoteRow = hasSinEstimacion
    ? ['* Sin estimación cargada. Se muestra el tiempo dedicado como referencia.', ...Array(12).fill('')]
    : null
  const sheetData = [
    [`Facturación DESOL — ${label}`, ...Array(12).fill('')],
    [periodText, ...Array(12).fill('')],
    Array(13).fill(''),
    headers,
    ...dataRows,
    totalsRow,
    ...(footnoteRow ? [footnoteRow] : []),
  ]

  const ws = XLSX.utils.aoa_to_sheet(sheetData)

  // Merge title and period rows across all columns (A1:M1, A2:M2)
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } },
  ]

  // Column widths (approximate)
  const colWidths = [20, 10, 45, 20, 20, 20, 14, 14, 14, 14, 14, 12, 14]
  ws['!cols'] = colWidths.map((w) => ({ wch: w }))

  // Cell styles using write options (xlsx community edition supports basic styles via cell_styles)
  // Title cell style
  const titleCell = ws['A1']
  if (titleCell) {
    titleCell.s = {
      font: { bold: true, sz: 14, color: { rgb: '1a1a2e' } },
      fill: { fgColor: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'left' },
    }
  }

  // Period cell style
  const periodCell = ws['A2']
  if (periodCell) {
    periodCell.s = {
      font: { color: { rgb: '666666' }, sz: 11 },
      alignment: { horizontal: 'left' },
    }
  }

  // Header row styles (row index 3 = row 4 in 1-based)
  const headerRowIdx = 3
  for (let c = 0; c < headers.length; c++) {
    const cellAddr = XLSX.utils.encode_cell({ r: headerRowIdx, c })
    if (ws[cellAddr]) {
      ws[cellAddr].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '1e3a5f' } },
        alignment: { horizontal: 'center' },
      }
    }
  }

  // Data row styles
  const dataStartRow = 4
  const EST_COL = 8 // "Hs. Estimadas" column index
  for (let i = 0; i < allRows.length; i++) {
    const row = allRows[i]
    const rowIdx = dataStartRow + i
    const isBillable = row.billable?.toUpperCase() === 'SI'
    for (let c = 0; c < headers.length; c++) {
      const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c })
      if (!ws[cellAddr]) ws[cellAddr] = { t: 's', v: '' }
      ws[cellAddr].s = isBillable
        ? { fill: { fgColor: { rgb: 'e8f5e9' } } }
        : { font: { color: { rgb: '999999' } } }
    }
    // Override Est. cell style for sinEstimacion rows
    if (row.sinEstimacion) {
      const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c: EST_COL })
      if (!ws[cellAddr]) ws[cellAddr] = { t: 's', v: '' }
      ws[cellAddr].s = {
        fill: { fgColor: { rgb: 'FFF3CD' } },
        font: { color: { rgb: '856404' } },
      }
    }
  }

  // Totals row style
  const totalsRowIdx = dataStartRow + allRows.length
  for (let c = 0; c < headers.length; c++) {
    const cellAddr = XLSX.utils.encode_cell({ r: totalsRowIdx, c })
    if (ws[cellAddr]) {
      ws[cellAddr].s = { font: { bold: true } }
    }
  }

  // Footnote style
  if (footnoteRow) {
    const footnoteCell = XLSX.utils.encode_cell({ r: totalsRowIdx + 1, c: 0 })
    if (ws[footnoteCell]) {
      ws[footnoteCell].s = { font: { italic: true, color: { rgb: '856404' } } }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, sheetName)

  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx', cellStyles: true })
  return new Uint8Array(buf)
}
