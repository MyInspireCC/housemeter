'use client'

import { useRouter } from 'next/navigation'
import { Account } from '@/features/account/account'
import type { Screen } from '@/lib/demo/labels'
import { useDemo } from '@/lib/demo/store'
import { screenPath } from '@/lib/routes'

export function AccountScreen({ screen }: { screen: Screen }) {
  const router = useRouter()
  const { setModal } = useDemo()
  return <Account screen={screen} set={(next) => router.push(screenPath[next])} modal={setModal} />
}
