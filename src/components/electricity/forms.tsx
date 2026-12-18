'use client'

import { useId, useState, type FormEvent } from 'react'
import { demoHouses, emptyHouse, joinDemo, money, today, unit, type Entry, type House, type Member } from '@/lib/demo/data'
import { actions, kindIcon, type ActionKind } from '@/lib/demo/labels'
import { Icon } from '@/components/ui/icons'
import { Field } from '@/components/ui/primitives'
import { field, outline, primary } from '@/components/ui/styles'

export function NumberField({ label, suffix, value, set, min = 0, invalid }: { label: string; suffix: string; value: string; set: (value: string) => void; min?: number; invalid?: string }) {
  return <Field label={label}><span className="relative block"><input className={`${field} min-h-12 pr-17 tabular-nums`} required type="number" inputMode="decimal" min={min} step="0.01" value={value} onChange={e => set(e.target.value)} placeholder="0.00" aria-invalid={invalid ? true : undefined} aria-describedby={invalid}/><span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md bg-soft px-2 py-0.5 font-medium text-muted">{suffix}</span></span></Field>
}
export function LivePreview({ title, value, hint }: { title: string; value: string; hint: string }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-green/20 bg-mint p-3 text-green" aria-live="polite"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-panel"><Icon name="chart" size={18}/></span><div className="min-w-0 flex-1"><p className="font-bold">{title}</p><p>{hint}</p></div><strong className="ml-auto text-[18px] tracking-tight tabular-nums">{value}</strong></div>
}
export function EntryForm({ h, kind, save }: { h: House; kind: ActionKind; save: (entry: Entry) => void }) {
  const [member, setMember] = useState('Leumas')
  const [meter, setMeter] = useState(kind === 'Reading' ? h.members.find(m => m.name === 'Leumas')?.meter || h.meters[0] : h.meters[0])
  const [before, setBefore] = useState<string | null>(null)
  const [after, setAfter] = useState('')
  const [amount, setAmount] = useState('')
  const [units, setUnits] = useState('')
  const [source, setSource] = useState('Manual')
  const [error, setError] = useState('')
  const errorId = useId()
  const isReading = kind === 'Reading'
  const meters = [...new Set([...h.meters, ...(h.members.find(m => m.name === member)?.meter ? [h.members.find(m => m.name === member)!.meter] : [])])]
  const latest = h.entries.filter(e => e.kind === 'Reading' && e.meter === meter && e.source === 'Manual' && e.status === 'Verified').sort((a,b) => b.date.localeCompare(a.date))[0]
  const previous = before ?? (latest?.current !== undefined ? String(Number(latest.current.toFixed(2))) : '')
  const consumption = Number(after) - Number(previous)
  const formSave = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const f = new FormData(ev.currentTarget)
    const val = (n: string) => String(f.get(n) ?? '').trim()
    if (isReading && source === 'Manual' && consumption < 0) return setError('Current reading cannot be lower than the previous reading.')
    save({ id: crypto.randomUUID(), kind, member, date: val('date'), meter: kind === 'Payment' ? undefined : meter, status: isReading && source !== 'Manual' ? 'Estimated' : 'Pending Verification', units: isReading ? source === 'Manual' ? consumption : undefined : kind === 'Recharge' ? Number(units) : undefined, amount: isReading ? undefined : Number(amount), previous: isReading && source === 'Manual' ? Number(previous) : undefined, current: isReading && source === 'Manual' ? Number(after) : undefined, source: isReading ? source : undefined, method: isReading ? undefined : val('method'), reference: val('reference'), notes: val('notes') })
  }
  return <form onSubmit={formSave} className="grid gap-4">
    <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="mb-2.5 font-bold">{isReading ? 'Meter details' : kind === 'Recharge' ? 'Purchase details' : 'Contribution details'}</legend>
      <Field label={kind === 'Recharge' ? 'Purchased by' : 'Member'}><select className={field} value={member} onChange={e => { setMember(e.target.value); if (isReading) { setMeter(h.members.find(m => m.name === e.target.value)?.meter || h.meters[0]); setBefore(null); setAfter(''); setError('') } }}>{h.members.filter(m => m.status === 'Active').map(m => <option key={m.name}>{m.name}</option>)}</select></Field>
      <Field label={kind === 'Recharge' ? 'Recharge date' : kind === 'Payment' ? 'Payment date' : 'Reading date'}><input name="date" type="date" className={field} required defaultValue={today} max={today}/></Field>
      {kind !== 'Payment' && <Field label={isReading ? 'Meter' : 'Household meter'}><select className={field} value={meter} onChange={e => { setMeter(e.target.value); setBefore(null); setAfter(''); setError('') }}>{(isReading ? meters : h.meters).map(v => <option key={v}>{v}</option>)}</select></Field>}
      {isReading ? <Field label="Reading source"><select className={field} value={source} onChange={e => { setSource(e.target.value); setError('') }}><option>Manual</option><option>Estimated</option><option>Residual</option></select></Field> : <Field label="Payment method"><select className={field} name="method"><option>Bank transfer</option><option>Card</option><option>Cash</option><option>Other</option></select></Field>}
    </fieldset>
    {isReading && !h.members.find(m => m.name === member)?.meter && <p className="rounded-xl bg-soft p-3 text-muted">No individual meter is assigned. A manual reading applies only to the household meter; individual usage stays pending until it can be estimated during reconciliation.</p>}
    {isReading && source !== 'Manual' ? <p className="rounded-xl bg-sand p-3 text-amber">This entry is not a measured reading and cannot finalize a balance.</p> : <fieldset className="grid gap-3 border-t border-line pt-3"><legend className="sr-only">{isReading ? 'Reading values' : 'Payment values'}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{isReading ? <>
        <NumberField label="Previous reading" suffix="kWh" value={previous} set={v => { setBefore(v); setError('') }}/>
        <NumberField label="Current reading" suffix="kWh" value={after} set={v => { setAfter(v); setError('') }} invalid={error ? errorId : undefined}/>
      </> : <>
        <NumberField label="Amount paid" suffix={h.currency} min={0.01} value={amount} set={setAmount}/>
        {kind === 'Recharge' && <NumberField label="Actual units received" suffix="kWh" min={0.01} value={units} set={setUnits}/>}
      </>}</div>
      {error && <p id={errorId} role="alert" className="rounded-lg bg-sand p-3 text-amber">{error}</p>}
      {isReading && <LivePreview title="Consumption" hint="Current minus previous reading" value={previous && after && consumption >= 0 ? `${unit(consumption)} kWh` : '—'}/>}
      {kind === 'Recharge' && <LivePreview title="Effective unit price" hint="Use the units on your receipt." value={Number(amount) > 0 && Number(units) > 0 ? `${money(Number(amount) / Number(units), h.currency, true)} / kWh` : '—'}/>}
      {kind === 'Payment' && <p className="flex items-start gap-2 rounded-xl bg-soft p-3 text-muted"><Icon name="info" size={17}/>A contribution doesn’t add electricity units to the meter.</p>}
    </fieldset>}
    <details className="rounded-xl border border-line px-3"><summary className="flex min-h-11 items-center justify-between gap-2 font-semibold">{isReading ? 'Add notes' : 'Add reference or notes'} <span className="inline-flex items-center gap-1.5 font-normal text-muted">Optional <Icon name="down" size={15}/></span></summary><div className="grid gap-3 pb-3">{!isReading && <Field label="Reference"><input className={field} name="reference" placeholder="Receipt or transfer reference"/></Field>}<Field label="Notes"><textarea className={`${field} py-2`} name="notes" rows={2} placeholder="Anything the household should know?"/></Field></div></details>
    <div className="grid gap-2 border-t border-line pt-4"><button className={`${primary} min-h-12`}><Icon name={kindIcon[kind]} size={17}/>{actions[kind]}</button><p className="text-center text-muted">Demo entry · Resets on reload</p></div>
  </form>
}

export function HouseForm({ save }: { save: (h: House) => void }) {
  const [step, setStep] = useState(1)
  const [draft, setDraft] = useState({ name: '', location: '', currency: 'NGN' })
  return <form key={step} className="grid gap-3" onSubmit={e => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (name: string) => String(f.get(name) ?? '').trim()
    if (step === 1) {
      if (!v('name') || !v('location')) return
      setDraft({ name: v('name'), location: v('location'), currency: v('currency') }); setStep(2)
    } else {
      if (!v('meter')) return
      save({ ...emptyHouse(draft.name, draft.location, v('meter'), draft.currency), charge: Number(v('charge')), standardUnits: Number(v('units')), allocation: v('allocation'), cycle: v('cycle') })
    }
  }}>
    <div className="mb-1"><p className="mb-2 font-semibold text-green">Step {step} of 2 · {step === 1 ? 'Household profile' : 'Meter and billing setup'}</p><progress className="h-2 w-full accent-[#087552]" aria-label="Household setup progress" max={2} value={step}/></div>
    {step === 1 ? <><Field label="Household name"><input autoFocus name="name" className={field} required defaultValue={draft.name} placeholder="e.g. Parkview Apartment"/></Field><Field label="Location"><input name="location" className={field} required defaultValue={draft.location} placeholder="e.g. Lekki, Lagos"/></Field><Field label="Currency"><select name="currency" className={field} defaultValue={draft.currency}><option value="NGN">NGN — Nigerian naira</option><option value="USD">USD — US dollar</option><option value="GBP">GBP — British pound</option></select></Field></> : <><Field label="Initial household meter"><input autoFocus name="meter" className={field} required defaultValue="Main meter"/></Field><div className="grid gap-3 sm:grid-cols-2"><Field label={`Standard recharge (${draft.currency})`}><input name="charge" className={field} type="number" min="0" step="0.01" placeholder="Optional"/></Field><Field label="Standard recharge units"><input name="units" className={field} type="number" min="0" step="0.01" placeholder="Optional"/></Field><Field label="Allocation method"><select name="allocation" className={field}><option>Equal split</option><option>Custom allocation</option><option>Usage based</option></select></Field><Field label="Billing preference"><select name="cycle" className={field}><option>Every 30 days</option><option>Calendar month</option><option>Manual cycle</option></select></Field></div><p className="text-muted">These preferences are editable. Receipts determine actual recharge units.</p></>}
    <div className="mt-2 flex gap-2">{step === 2 && <button type="button" className={outline} onClick={() => setStep(1)}>Back</button>}<button className={`${primary} flex-1`}>{step === 1 ? 'Continue' : 'Create household'}</button></div>
  </form>
}
export function JoinForm({ join }: { join: (h: House) => void }) {
  const [code, setCode] = useState('')
  const [preview, setPreview] = useState<House>()
  const [error, setError] = useState(false)
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); if (preview) return join(preview); const found = [...demoHouses,joinDemo].find(h => code.trim().toUpperCase().split(/[/?=#]/).filter(Boolean).at(-1) === h.code); setPreview(found); setError(!found) }}>
    <Field label="Invitation code or link"><input className={field} required value={code} onChange={e => { setCode(e.target.value); setError(false); setPreview(undefined) }} placeholder="GARDEN-DEMO"/></Field>
    <p className="text-muted">Try <strong>GARDEN-DEMO</strong> to preview a household invitation.</p>{error && <p role="alert" className="rounded-lg bg-sand p-3 text-amber">We couldn’t find that demo invitation. Check the code and try again.</p>}{preview && <p className="rounded-lg bg-mint p-3 text-green"><strong>{preview.name}</strong><br/>{preview.location}</p>}<button className={primary}>{preview ? 'Confirm membership' : 'Find household'}</button></form>
}
export function InviteForm({ h, save }: { h: House; save: (m: Member) => void }) {
  const [error,setError] = useState('')
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const name = String(f.get('name') ?? '').trim(); if (!name || h.members.some(m => m.name.toLowerCase() === name.toLowerCase())) return setError('Enter a name that isn’t already on the member list.'); save({name,role:f.get('role') as Member['role'],meter:'',status:'Invited',allocation:0}) }}>
    <Field label="Name"><input required name="name" className={field}/></Field><Field label="Email"><input required name="email" type="email" className={field} placeholder="name@example.com"/></Field><Field label="Role"><select className={field} name="role"><option>Member</option><option>Administrator</option></select></Field>{error && <p role="alert" className="text-amber">{error}</p>}<button className={primary}>Create demo invitation</button>
  </form>
}
