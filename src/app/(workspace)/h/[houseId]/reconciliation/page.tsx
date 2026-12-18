import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Reconciliation · HouseMeter" }

import { ReconcilePage } from '@/features/reconciliation/reconcile-page'

export default function Page() {
  return <ReconcilePage />
}
