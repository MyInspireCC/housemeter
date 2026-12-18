import type { Metadata } from 'next'

export const metadata: Metadata = { title: "History · HouseMeter" }

import { HistoryPage } from '@/features/history/history-page'

export default function Page() {
  return <HistoryPage />
}
