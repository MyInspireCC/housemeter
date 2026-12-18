import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Recharges · HouseMeter" }

import { RechargesPage } from '@/features/recharges/recharges-page'

export default function Page() {
  return <RechargesPage />
}
