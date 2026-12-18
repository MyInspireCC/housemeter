import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Verify email · HouseMeter" }

import { AccountScreen } from '@/features/account/account-screen'

export default function Page() {
  return <AccountScreen screen="verify" />
}
