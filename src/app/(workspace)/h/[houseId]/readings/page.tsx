import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Meter readings · HouseMeter" }

import { ReadingsPage } from '@/features/readings/readings-page'

export default function Page() {
  return <ReadingsPage />
}
