import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Create account · HouseMeter" }

import { AccountScreen } from '@/features/account/account-screen'

export default function Page() {
  return <AccountScreen screen="signup" />
}
