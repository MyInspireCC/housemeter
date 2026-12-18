'use client'

import Link from 'next/link'
import { Heading } from '@/components/ui/heading'
import { Icon } from '@/components/ui/icons'
import { quiet, panel } from '@/components/ui/styles'
import { Questions } from '@/features/landing/landing'
import { useWorkspace } from '@/lib/demo/workspace'

export function HelpPage() {
  const { house } = useWorkspace()
  if (!house) return null
  return <>
    <Heading title="Help" subtitle="Get to know how HouseMeter handles shared electricity." />
    <div className={`${panel} p-5`}><Questions /><Link href="/" className={`${quiet} mt-2`}>Visit HouseMeter website <Icon name="arrow" size={16} /></Link></div>
  </>
}
