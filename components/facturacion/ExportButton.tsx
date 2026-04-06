'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { ColaboradorData } from '@/lib/types'
import { generateExcel } from '@/lib/excel'

interface ExportButtonProps {
  collaborators: ColaboradorData[]
  month: string
  period: { from: string; to: string }
}

export function ExportButton({ collaborators, month, period }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)

  async function handleExport() {
    if (isExporting) return
    setIsExporting(true)
    try {
      const bytes = generateExcel(collaborators, month, period)
      const blob = new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `facturacion-DESOL-${month}.xlsx`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={isExporting || collaborators.length === 0}
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue text-white text-sm font-medium
        hover:bg-blue/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
    >
      {isExporting ? (
        <Loader2 size={15} className="animate-spin" />
      ) : (
        <Download size={15} />
      )}
      Exportar Excel
    </button>
  )
}
