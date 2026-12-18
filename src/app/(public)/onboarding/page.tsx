import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Onboarding · HouseMeter" }

import { AccountScreen } from '@/features/account/account-screen'

export default function Page() {
  return <AccountScreen screen="onboarding" />
}
