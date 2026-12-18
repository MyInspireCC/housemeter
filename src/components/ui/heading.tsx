'use client'

import type { ReactNode } from 'react'

export function Heading({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-[30px] font-[750] tracking-[-.05em] sm:text-4xl">{title}</h1><p className="mt-1 text-[15px] text-muted">{subtitle}</p></div>{children}</div>
}
