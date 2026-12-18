'use client'

import { dateText, inCycle, money, snapshot, start, today, unit, type House } from '@/lib/demo/data'
import { type Page } from '@/lib/demo/labels'
import { Icon } from '@/components/ui/icons'
import { Avatar, Empty } from '@/components/ui/primitives'
import { outline, panel, primary, quiet } from '@/components/ui/styles'
import { Entries } from '@/components/electricity/entries'
import { ElectricityCard, MyElectricity, Plot } from '@/components/electricity/widgets'

export function Overview({ h, go, action, open }: { h: House; go: (p: Page) => void; action: (kind: 'Reading' | 'Recharge' | 'Payment') => void; open: (id: string) => void }) {
  const s = snapshot(h)
  const entries = [...h.entries].sort((a,b) => b.date.localeCompare(a.date))
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-green"><span className="size-2 rounded-full bg-[#169c70]"/>{h.name}<span className="font-normal text-muted">· Demo workspace</span></div><h1 className="sr-only">Overview</h1><p className="text-[29px] leading-tight font-[750] tracking-[-.055em] sm:text-[36px]">Good morning, Leumas</p><p className="mt-1.5 text-[15px] text-muted">Here&apos;s what&apos;s happening with your electricity.</p></div><span className="inline-flex min-h-11 items-center gap-2 px-1 text-muted"><Icon name="calendar" size={17}/>{dateText(start)} – {dateText(today, true)}</span></div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[17px] font-bold tracking-tight">Household at a glance</h2><span className="text-muted">Current billing cycle</span></div>
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
      <ElectricityCard remaining={s.hasUsage ? s.remaining : undefined} purchased={s.purchased}/>
      <div className={`${panel} grid min-[390px]:grid-cols-2 divide-line min-[390px]:divide-x max-[389px]:divide-y`}>
        {[{ title: 'Household consumption', icon: 'chart', amount: s.hasUsage ? unit(s.usage) : '—', suffix: s.hasUsage ? 'kWh' : '', caption: s.hasUsage ? 'Estimated usage' : 'Pending reading' }, { title: 'Total recharge spending', icon: 'payment', amount: money(s.spending, h.currency), caption: `${h.entries.filter(e => inCycle(e) && e.kind === 'Recharge' && e.status === 'Confirmed').length} confirmed this cycle` }].map(metric => <div className="min-w-0 self-stretch p-4 sm:p-5" key={metric.title}><div className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name={metric.icon} size={16}/></span><h3 className="font-semibold leading-tight text-muted">{metric.title}</h3></div><p className="mt-2.5 text-[29px] leading-tight font-[750] tracking-[-.05em] tabular-nums">{metric.amount}{metric.suffix && <span className="ml-1 text-sm font-semibold tracking-normal text-muted">{metric.suffix}</span>}</p><p className="mt-1 text-muted">{metric.caption}</p></div>)}
      </div>
    </div>
    <div className="my-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"><span className="font-semibold text-muted sm:col-span-3">Quick actions</span><button className={`${primary} w-full`} onClick={() => action('Reading')}><Icon name="plus" size={17}/>Record reading</button><button className={`${outline} w-full`} onClick={() => action('Recharge')}><Icon name="recharge" size={17}/>Add recharge</button><button className={`${outline} w-full`} onClick={() => action('Payment')}><Icon name="payment" size={17}/>Record payment</button></div>
    <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]"><Plot key={h.id} h={h}/><MyElectricity h={h} go={() => go('Payments')}/></div>
    <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
      <section className={panel}><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4 sm:px-5"><div><h2 className="text-[18px] font-bold tracking-tight">Recent activity</h2><p className="mt-1 text-muted">The latest updates across your household.</p></div><button className={quiet} onClick={() => go('History')}>View history <Icon name="arrow" size={16}/></button></div><Entries h={h} entries={entries.slice(0, 5)} open={open} empty={<Empty title="No activity yet" text="Your household’s readings, recharges and contributions will show up here."/>}/></section>
      <section className={`${panel} p-4 sm:p-5`}><h2 className="text-[18px] font-bold tracking-tight">Member consumption</h2><p className="mt-1 text-muted">Usage against each member’s allocation.</p><ul className="mt-2 divide-y divide-line">{h.members.filter(m => m.status === 'Active').map((m,i) => <li key={m.name} className="py-3"><div className="flex items-center gap-2"><Avatar name={m.name} index={i}/><div className="min-w-0 flex-1"><strong>{m.name}</strong><p className="text-muted">{m.consumed === undefined ? 'Pending reading' : `${unit(m.consumed)} / ${unit(m.allocation)} kWh used`}</p>{m.consumed !== undefined && <p className="text-muted">{m.allocation >= m.consumed ? 'Unused allocation' : 'Over allocation'} · {unit(Math.abs(m.allocation - m.consumed))} kWh · Estimated</p>}</div></div>{m.consumed !== undefined && m.allocation > 0 && <div aria-hidden="true" className="mt-2 h-1.5 rounded-full bg-mint"><div className="h-full rounded-full bg-[#15976b]" style={{ width: `${Math.min(100, m.consumed / m.allocation * 100)}%` }}/></div>}</li>)}</ul><button className={quiet} onClick={() => go('Reconciliation')}>See breakdown <Icon name="arrow" size={16}/></button></section>
    </div>
  </>
}
