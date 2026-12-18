import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Settings · HouseMeter" }

import { SettingsPage } from '@/features/settings/settings-page'

export default function Page() {
  return <SettingsPage />
}
