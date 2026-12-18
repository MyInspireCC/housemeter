'use client'

import { useState } from 'react'
import { dateText, inCycle, money, shift, snapshot, start, today, unit, type House } from '@/lib/demo/data'
import { actions, entryName, kindIcon, type ActionKind } from '@/lib/demo/labels'
import { Heading } from '@/components/ui/heading'
import { Icon } from '@/components/ui/icons'
import { Avatar, Badge, Empty, Field } from '@/components/ui/primitives'
import { field, outline, panel, primary } from '@/components/ui/styles'
import { Entries } from '@/components/electricity/entries'
import { Metric } from '@/components/electricity/widgets'

export function Ledger({ page, h, action, open, message }: { page: 'History' | 'Meter Readings' | 'Payments' | 'Recharges'; h: House; action: (k: ActionKind) => void; open: (id: string) => void; message: (s: string) => void }) {
  const [text, setText] = useState('')
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('')
  const [member, setMember] = useState('')
  const [range, setRange] = useState('')
  const [from, setFrom] = useState(start)
  const [to, setTo] = useState(today)
  const k = page === 'Recharges' ? 'Recharge' : page === 'Payments' ? 'Payment' : page === 'Meter Readings' ? 'Reading' : undefined
  const s = snapshot(h)
  const meterList = [...new Set([...h.meters, ...h.members.filter(m => m.status === 'Active').map(m => m.meter).filter(Boolean)])]
  const rows = h.entries.filter(e => (!k || e.kind === k) && (!kind || kind === e.kind) && (!status || status === e.status) && (!member || member === e.member) && (!range || (range === 'Current cycle' ? inCycle(e) : range === 'Previous cycle' ? e.date >= shift(-59) && e.date < start : e.date >= from && e.date <= to)) && `${entryName[e.kind]} ${e.member} ${e.meter ?? ''} ${e.reference ?? ''} ${e.notes ?? ''}`.toLowerCase().includes(text.trim().toLowerCase())).sort((a,b) => b.date.localeCompare(a.date))
  const subtitles = { 'Meter Readings': 'Track household and individual meter readings for this billing cycle.', Recharges: 'Keep a clear record of electricity purchases and actual units received.', Payments: 'Demo figures only. These amounts are estimates until reconciliation is verified.', History: 'A single record of everything that’s happened in this household.' }
  const amount = (n: number) => money(n, h.currency)
  const estimate = (n?: number) => n === undefined ? '—' : amount(n)
  const summaries = k === 'Recharge' ? [['Recharge spending', amount(s.spending)], ['Units purchased', `${unit(s.purchased)} kWh`], ['Confirmed this cycle', String(h.entries.filter(e => inCycle(e) && e.kind === k && e.status === 'Confirmed').length)]] : k === 'Payment' ? [['My contributions', amount(s.paid('Leumas'))], ['Estimated contribution', estimate(s.me?.expected)], ['Estimated outstanding', estimate(s.owed)], ['Estimated credit', estimate(s.me?.expected === undefined ? undefined : Math.max(0, s.paid('Leumas') - s.me.expected))]] : []
  return <><Heading title={page} subtitle={subtitles[page]}>{k ? <button className={primary} onClick={() => action(k)}><Icon name="plus" size={17}/>{actions[k]}</button> : <button className={outline} onClick={() => message('Export is a preview only. No file was created.')}><Icon name="download" size={17}/>Export</button>}</Heading>
    {!!summaries.length && <div className={`mb-5 grid gap-3 min-[375px]:grid-cols-2 ${k === 'Payment' ? 'xl:grid-cols-4' : 'lg:grid-cols-3'}`}>{summaries.map(([title, value], i) => <Metric key={title} title={title} value={value} footer={k === 'Payment' && i > 0 ? 'Estimated' : 'Current cycle · Confirmed records'} icon={kindIcon[k!]} feature={i === 0}/>)}</div>}
    {k === 'Reading' && <section className={`${panel} mb-5 p-5`}><div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-bold">Meter overview</h2><span className="text-muted">{dateText(start)} – {dateText(today, true)}</span></div><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{meterList.map(meter => {
      const latest = h.entries.filter(e => e.kind === 'Reading' && e.meter === meter).sort((a,b) => b.date.localeCompare(a.date))[0]
      return <div key={meter} className="rounded-xl border border-line p-3"><h3 className="font-semibold">{meter}</h3><p className="my-2 text-muted">{latest?.current !== undefined ? `${unit(latest.current)} kWh reading · ${dateText(latest.date)}` : 'No measured reading yet'}</p><Badge>{latest ? latest.status : 'Pending Reading'}</Badge></div>
    })}</div>{h.members.some(m => !m.meter && m.status === 'Active') && <p className="mt-4 text-muted"><strong>Without an individual meter:</strong> Consumption will be estimated during reconciliation when sufficient household meter data is available.</p>}</section>}
    {k === 'Payment' && <section className={`${panel} mb-5 p-5`}><h2 className="text-lg font-bold">Household contributions</h2><ul className="mt-2 divide-y divide-line">{h.members.map((m,i) => { const paid = s.paid(m.name); return <li key={m.name} className="flex flex-wrap items-center gap-2 py-2"><Avatar name={m.name} index={i}/><strong className="flex-1">{m.name}</strong><span>{amount(paid)} verified</span><Badge>{m.expected === undefined ? 'Awaiting Reconciliation' : paid > m.expected ? 'Overpaid' : paid === m.expected ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Outstanding'}</Badge></li> })}</ul></section>}
    <section className={panel}><div className="border-b border-line p-4 sm:p-5"><h2 className="mb-3 text-lg font-bold">{page === 'History' ? 'All transactions' : k === 'Reading' ? 'Reading log' : `${k} history`}</h2><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))]">
      <label className="relative"><Icon name="search" className="absolute top-3 left-3 text-muted" size={17}/><input aria-label="Search transactions" className={`${field} pl-9`} placeholder="Search transactions" value={text} onChange={e => setText(e.target.value)}/></label>
      {!k && <select aria-label="Transaction type" className={field} value={kind} onChange={e => setKind(e.target.value)}><option value="">All types</option>{Object.keys(kindIcon).map(v => <option key={v}>{v}</option>)}</select>}
      <select aria-label="Date filter" className={field} value={range} onChange={e => setRange(e.target.value)}><option value="">All dates</option><option>Current cycle</option><option>Previous cycle</option><option>Custom period</option></select>
      <select aria-label="Member filter" className={field} value={member} onChange={e => setMember(e.target.value)}><option value="">All members</option>{h.members.map(m => <option key={m.name}>{m.name}</option>)}</select>
      <select aria-label="Status filter" className={field} value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{[...new Set(h.entries.filter(e => !k || e.kind === k).map(e => e.status))].map(v => <option key={v}>{v}</option>)}</select>
    </div>{range === 'Custom period' && <div className="mt-3 grid gap-2 sm:grid-cols-2"><Field label="From"><input className={field} type="date" value={from} onChange={e => setFrom(e.target.value)}/></Field><Field label="To"><input className={field} type="date" value={to} onChange={e => setTo(e.target.value)}/></Field></div>}<p className="mt-3 text-muted" aria-live="polite">{rows.length} {rows.length === 1 ? 'record' : 'records'}</p></div>
    <Entries entries={rows} h={h} open={open} detailed empty={<Empty title={h.entries.some(e => !k || e.kind === k) ? 'No matching transactions' : k === 'Reading' ? 'No meter readings' : `No ${k ? k.toLowerCase() + 's' : 'transactions'} yet`} text="Try a different filter or add a new record to this household." action={k ? actions[k] : undefined} onAction={k ? () => action(k) : undefined}/>}/></section></>
}
