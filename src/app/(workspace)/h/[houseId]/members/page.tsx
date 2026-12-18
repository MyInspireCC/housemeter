import type { Metadata } from 'next'

export const metadata: Metadata = { title: "Members · HouseMeter" }

import { MembersPage } from '@/features/members/members-page'

export default function Page() {
  return <MembersPage />
}
