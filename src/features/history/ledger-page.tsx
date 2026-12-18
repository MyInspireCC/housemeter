'use client'

import { Ledger } from '@/features/history/ledger'
import { useWorkspace } from '@/lib/demo/workspace'

export function LedgerPage({ page }: { page: 'History' | 'Meter Readings' | 'Payments' | 'Recharges' }) {
  const { house, action, open, notify } = useWorkspace()
  if (!house) return null
  return <Ledger page={page} h={house} action={action} open={open} message={notify} />
}
