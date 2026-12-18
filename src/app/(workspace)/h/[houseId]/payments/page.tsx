import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Payments · HouseMeter" }

import { PaymentsPage } from '@/features/payments/payments-page'

export default function Page() {
  return <PaymentsPage />
}
