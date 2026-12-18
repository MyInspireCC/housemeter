'use client'

import { Overview } from '@/features/dashboard/overview'
import { useWorkspace } from '@/lib/demo/workspace'

export function OverviewPage() {
  const { house, go, action, open } = useWorkspace()
  if (!house) return null
  return <Overview h={house} go={go} action={action} open={open} />
}
