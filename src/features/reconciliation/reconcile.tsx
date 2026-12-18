'use client'

import { useState } from 'react'
import { dateText, inCycle, money, snapshot, start, today, total, unit, type House } from '@/lib/demo/data'
import { Heading } from '@/components/ui/heading'
import { Icon } from '@/components/ui/icons'
import { Avatar, Badge } from '@/components/ui/primitives'
import { ctl, outline, panel, primary } from '@/components/ui/styles'
import { Metric } from '@/components/electricity/widgets'

export function Reconcile({ h, confirm }: { h: House; confirm: () => void }) {
  const [step, setStep] = useState(0)
  const s = snapshot(h)
  const verifiedHouse = h.entries.some(e => inCycle(e) && e.kind === 'Reading' && e.status === 'Verified' && h.meters.includes(e.meter ?? ''))
  const steps = [
    ['Electricity purchases', `${unit(s.purchased)} kWh from confirmed recharges this cycle.`],
    ['Meter readings', verifiedHouse ? 'A verified household reading is available. The sample usage and individual allocations still need reconciliation.' : 'A verified household reading is missing. Estimated and residual readings are not verified measurements.'],
    ['Allocations', `Allocation preference: ${h.allocation}. Displayed member allocations are illustrative.`],
    ['Consumption and balances', 'Compare usage with allocation below. Unused units and excess usage are not automatic financial credits or charges.'],
    ['Financial contributions', `Verified contributions in this cycle: ${money(total(h.members.map(m => s.paid(m.name))), h.currency)}. Expected contributions are illustrative.`],
    ['Confirm reconciliation', 'You can record a review, but this prototype cannot finalize unverified balances.'],
  ]
  return <><Heading title="Electricity Reconciliation" subtitle="See how electricity was shared, used, and settled during this billing cycle."/>
    <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><Metric title="Total units purchased" value={unit(s.purchased)} suffix="kWh" footer={`${dateText(start)} – ${dateText(today)}`} icon="recharge" feature/><Metric title="Total units consumed" value={s.hasUsage ? unit(s.usage) : '—'} suffix="kWh" footer="Estimated household usage" icon="chart"/><Metric title="Remaining household units" value={s.hasUsage ? unit(s.remaining) : '—'} suffix="kWh" footer="Estimated" icon="reading" warning/></div>
    <div className={`${panel} mb-5 p-4 sm:p-5`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Cycle review</h2><Badge>{h.reconciled ? 'Review recorded' : 'Awaiting Reconciliation'}</Badge></div><div className="my-3 grid grid-cols-2 gap-2 xl:grid-cols-6">{steps.map(([title], i) => <button key={title} aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)} className={`${ctl} justify-start! text-left ${step === i ? 'bg-mint text-green' : 'bg-soft text-muted'}`}><span>{i+1}.</span>{title}</button>)}</div><p className="rounded-lg bg-sand p-3 text-amber">{steps[step][1]}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => setStep(step-1)} disabled={!step} className={`${outline} disabled:text-muted`}>Back</button>{step < 5 ? <button className={primary} onClick={() => setStep(step+1)}>Continue <Icon name="arrow" size={16}/></button> : <><button className={primary} onClick={confirm} disabled={h.reconciled}>Record review</button><button className={outline} disabled>Finalize reconciliation</button></>}</div></div>
    <section className={panel}><div className="p-5"><h2 className="text-lg font-bold">Member breakdown</h2><p className="mt-1 text-muted">Illustrative allocations and balances. Only confirmed contributions are reflected as paid.</p></div><div className="divide-y divide-line border-t border-line">{h.members.map((m,i) => { const paid = s.paid(m.name); const bal = m.consumed === undefined ? undefined : m.allocation - m.consumed; return <details key={m.name} className="px-4 sm:px-5"><summary className="flex min-h-14 flex-wrap items-center gap-2 py-2"><Avatar name={m.name} index={i}/><strong className="mr-auto">{m.name}</strong><Badge>{m.consumed === undefined ? 'Pending Reading' : 'Estimated'}</Badge><Icon name="down" size={16}/></summary><dl className="grid grid-cols-2 gap-3 pb-4 xl:grid-cols-6">{[['Allocated units', `${unit(m.allocation)} kWh`], ['Consumed units', m.consumed === undefined ? '—' : `${unit(m.consumed)} kWh`], ['Unit balance', bal === undefined ? '—' : `${bal < 0 ? '−' : '+'}${unit(Math.abs(bal))} kWh`], ['Expected contribution', m.expected === undefined ? '—' : money(m.expected, h.currency)], ['Amount paid', money(paid,h.currency)], ['Outstanding / credit', m.expected === undefined ? '—' : `${money(Math.abs(m.expected-paid),h.currency)} ${m.expected < paid ? 'credit' : 'due'}`]].map(([label,value]) => <div key={label} className="rounded-lg bg-soft p-2.5"><dt className="text-muted">{label}</dt><dd className="mt-1 font-semibold tabular-nums">{value}</dd></div>)}</dl><p className="pb-4 text-muted">Unit balance is allocated minus consumed. Estimated money due is expected contribution minus verified payments.</p></details> })}</div></section></>
}
