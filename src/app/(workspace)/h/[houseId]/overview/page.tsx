import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Overview · HouseMeter" }

import { OverviewPage } from '@/features/dashboard/overview-page'

export default function Page() {
  return <OverviewPage />
}
