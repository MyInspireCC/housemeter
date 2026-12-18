import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Forgot password · HouseMeter" }

import { AccountScreen } from '@/features/account/account-screen'

export default function Page() {
  return <AccountScreen screen="forgot" />
}
