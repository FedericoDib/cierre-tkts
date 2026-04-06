'use client'

import { useQuery } from '@tanstack/react-query'
import { ApiResponse } from '@/lib/types'

async function fetchTickets(month: string): Promise<ApiResponse> {
  const res = await fetch(`/api/tickets?month=${month}`)
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Error desconocido' }))
    throw new Error(error.error ?? `Error ${res.status}`)
  }
  return res.json()
}

export function useTickets(month: string) {
  return useQuery<ApiResponse, Error>({
    queryKey: ['tickets', month],
    queryFn: () => fetchTickets(month),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  })
}
