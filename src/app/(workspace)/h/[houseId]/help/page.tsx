import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Help · HouseMeter" }

import { HelpPage } from '@/features/help/help-page'

export default function Page() {
  return <HelpPage />
}
