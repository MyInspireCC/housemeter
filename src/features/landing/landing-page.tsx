'use client'

import { useRouter } from 'next/navigation'
import { Landing } from '@/features/landing/landing'
import type { Screen } from '@/lib/demo/labels'
import { screenPath } from '@/lib/routes'

export function LandingPage() {
  const router = useRouter()
  return <Landing set={(screen: Screen) => router.push(screenPath[screen])} />
}
