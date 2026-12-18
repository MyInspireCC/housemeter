'use client'

import { Reconcile } from '@/features/reconciliation/reconcile'
import { useWorkspace } from '@/lib/demo/workspace'

export function ReconcilePage() {
  const { house, admin, setModal, notify } = useWorkspace()
  if (!house) return null
  return <Reconcile h={house} confirm={() => admin ? setModal({ type: 'confirm' }) : notify('Only administrators can record a reconciliation review.')} />
}
