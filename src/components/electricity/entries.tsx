'use client'

import type { ReactNode } from 'react'
import { dateText, money, unit, type Entry, type House } from '@/lib/demo/data'
import { entryName, kindIcon } from '@/lib/demo/labels'
import { Icon } from '@/components/ui/icons'
import { Badge } from '@/components/ui/primitives'

export function Entries({ entries, h, open, empty, detailed = false }: { entries: Entry[]; h: House; open: (id: string) => void; empty: ReactNode; detailed?: boolean }) {
  if (!entries.length) return <>{empty}</>
  return <div className="divide-y divide-line">{detailed && <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1.15fr_1.2fr_20px] gap-3 bg-soft px-5 py-2.5 font-semibold text-muted lg:grid"><span>Transaction</span><span>Date</span><span>Member</span><span>Amount / units</span><span>Status</span></div>}
    {entries.map(e => <button key={e.id} onClick={() => open(e.id)} className={`grid w-full items-center gap-x-2 gap-y-2 px-4 py-3 text-left transition-colors hover:bg-soft sm:px-5 ${detailed ? 'grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1.15fr_1.2fr_20px] lg:gap-3' : 'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_auto_minmax(95px,auto)_20px] md:gap-5'}`}>
      <span className="flex min-w-0 items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${e.kind === 'Payment' ? 'bg-sand text-amber' : 'bg-mint text-green'}`}><Icon name={kindIcon[e.kind]} size={17}/></span><span className="min-w-0"><span className="block font-semibold">{entryName[e.kind]}</span><span className={`block text-muted ${detailed ? 'lg:hidden' : ''}`}>{e.member} · {dateText(e.date)}</span>{detailed && e.meter && <span className="hidden text-muted lg:block">{e.meter}</span>}</span></span>
      {detailed && <><span className="hidden text-muted lg:block">{dateText(e.date)}</span><span className="hidden text-muted lg:block">{e.member}</span></>}
      <span className="text-right font-semibold tabular-nums lg:text-left">{e.amount === undefined ? e.units === undefined ? '—' : `${unit(e.units)} kWh` : money(e.amount, h.currency)}{e.amount !== undefined && e.units !== undefined && <span className="block font-medium text-muted">{unit(e.units)} kWh</span>}</span>
      <span className={`col-start-1 pl-11.5 ${detailed ? 'lg:col-auto lg:pl-0' : 'md:col-auto md:pl-0'}`}><Badge>{e.status}</Badge></span><Icon name="right" size={16} className={`hidden text-muted ${detailed ? 'lg:block' : 'md:block'}`}/>
    </button>)}</div>
}
