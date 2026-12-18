'use client'

import { useState } from 'react'
import type { House } from '@/lib/demo/data'
import { Heading } from '@/components/ui/heading'
import { Icon } from '@/components/ui/icons'
import { Dialog, Field } from '@/components/ui/primitives'
import { ctl, field, outline, panel, primary } from '@/components/ui/styles'

export function Preferences({ h, admin, dark, toggle, update, notify }: { h: House; admin: boolean; dark: boolean; toggle: () => void; update: (patch: Partial<House>) => void; notify: (s: string) => void }) {
  const [section, setSection] = useState('Household Profile')
  const [pending, setPending] = useState<Partial<House> | null>(null)
  const [error, setError] = useState('')
  const options = ['Household Profile', 'Locations', 'Electricity Meters', 'Tariff Configuration', 'Allocation Rules', 'Billing Preferences', 'Member Permissions', 'Notifications', 'Appearance', 'Account Settings']
  const personal = ['Notifications', 'Appearance', 'Account Settings'].includes(section)
  return <><Heading title="Settings" subtitle="Make HouseMeter work for your household."/><div className="grid items-start gap-4 lg:grid-cols-[225px_minmax(0,1fr)]"><div className={`${panel} grid grid-cols-1 p-2 min-[375px]:grid-cols-2 lg:grid-cols-1`}>{options.map(o => <button key={o} className={`${ctl} justify-start! text-left ${o === section ? 'bg-mint text-green' : 'text-muted hover:bg-soft'}`} aria-pressed={o === section} onClick={() => { setSection(o); setError('') }}>{o}</button>)}</div>
    <section className={`${panel} p-4 sm:p-6`}><h2 className="text-xl font-bold">{section}</h2>{!admin && !personal && <p className="mt-2 text-muted">Only household administrators can change these preferences.</p>}
    {section === 'Appearance' ? <button className={`${outline} mt-4`} aria-pressed={dark} onClick={toggle}><Icon name={dark ? 'sun' : 'moon'}/>{dark ? 'Switch to light mode' : 'Switch to dark mode'}</button> : section === 'Account Settings' ? <p className="mt-3 text-muted">Signed in as Leumas for this demo. No real account is connected.</p> : <form key={section} className="mt-4" onSubmit={e => {
      e.preventDefault(); const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? '').trim()
      let patch: Partial<House> = {}
      if (section === 'Household Profile') { if (!v('name')) return setError('Enter a household name.'); patch = { name: v('name') } }
      if (section === 'Locations') { if (!v('location')) return setError('Enter a location.'); patch = { location: v('location') } }
      if (section === 'Electricity Meters') { if (!v('meter') || h.meters.some(m => m.toLowerCase() === v('meter').toLowerCase())) return setError('Enter a new, unique meter name.'); patch = { meters: [...h.meters, v('meter')] } }
      if (section === 'Tariff Configuration') patch = { charge: Number(v('charge')), standardUnits: Number(v('units')) }
      if (section === 'Allocation Rules') patch = { allocation: v('allocation') }
      if (section === 'Billing Preferences') patch = { cycle: v('cycle') }
      if (section === 'Member Permissions') patch = { permissions: v('permissions') }
      if (section === 'Notifications') patch = { notifications: f.has('notifications') }
      setError('')
      if (['Tariff Configuration', 'Allocation Rules', 'Billing Preferences', 'Member Permissions'].includes(section)) setPending(patch)
      else { update(patch); notify('Preferences updated for this session.'); if (section === 'Electricity Meters') e.currentTarget.reset() }
    }}><fieldset disabled={!admin && !personal} className="grid max-w-lg gap-3">
      {section === 'Household Profile' && <Field label="Household name"><input className={field} name="name" defaultValue={h.name} required/></Field>}
      {section === 'Locations' && <Field label="Household location"><input className={field} name="location" defaultValue={h.location} required/></Field>}
      {section === 'Electricity Meters' && <><p className="text-muted">Current meters: {h.meters.join(', ')}</p><Field label="Add a meter"><input className={field} name="meter" required placeholder="New meter name"/></Field></>}
      {section === 'Tariff Configuration' && <><Field label={`Standard recharge amount (${h.currency})`}><input className={field} type="number" name="charge" defaultValue={h.charge} min="0" step="0.01" required/></Field><Field label="Standard recharge units (kWh)"><input className={field} type="number" name="units" defaultValue={h.standardUnits} min="0" step="0.01" required/></Field><p className="text-muted">For planning only. Actual units always come from the receipt.</p></>}
      {section === 'Allocation Rules' && <Field label="Default allocation"><select className={field} name="allocation" defaultValue={h.allocation}><option>Equal split</option><option>Custom allocation</option><option>Usage based</option></select></Field>}
      {section === 'Billing Preferences' && <><Field label="Billing schedule"><select className={field} name="cycle" defaultValue={h.cycle}><option>Every 30 days</option><option>Calendar month</option><option>Manual cycle</option></select></Field><p className="text-muted">This preference does not change the fixed sample data window.</p></>}
      {section === 'Member Permissions' && <Field label="Entry recording"><select className={field} name="permissions" defaultValue={h.permissions ?? 'Members can record entries'}><option>Members can record entries</option><option>Administrators only</option></select></Field>}
      {section === 'Notifications' && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="notifications" defaultChecked={h.notifications !== false} className="accent-[#087552]"/>Show household reminders in the demo</label>}
      {error && <p role="alert" className="text-amber">{error}</p>}<button className={`${primary} justify-self-start`}>Save changes</button>
    </fieldset></form>}</section></div>
    {pending && <Dialog title="Confirm settings change" subtitle="These preferences apply to this household for this demo session." close={() => setPending(null)}><div className="flex flex-wrap gap-2"><button className={outline} onClick={() => setPending(null)}>Cancel</button><button className={primary} onClick={() => { update(pending); setPending(null); notify('Preferences updated for this session.') }}>Confirm changes</button></div></Dialog>}
  </>
}
