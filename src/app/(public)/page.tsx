import type { Metadata } from 'next'

export const metadata: Metadata = { title: "HouseMeter — Shared electricity, simplified" }

import { LandingPage } from '@/features/landing/landing-page'

export default function Page() {
  return <LandingPage />
}
