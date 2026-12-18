/** Mock prototype data copied from the Figma Make export.
 *  Display helpers and sample households only — not billing, authentication, or stored records.
 *  Edits live in memory and reset on reload. */
export type Kind = 'Recharge' | 'Payment' | 'Reading' | 'Reconciliation' | 'Adjustment'
export type Entry = { id: string; kind: Kind; date: string; member: string; meter?: string; amount?: number; units?: number; status: string; method?: string; reference?: string; notes?: string; source?: string; previous?: number; current?: number }
export type Member = { name: string; role: 'Administrator' | 'Member'; meter: string; status: string; allocation: number; consumed?: number; expected?: number }
export type House = { id: string; name: string; location: string; code: string; currency: string; meters: string[]; entries: Entry[]; members: Member[]; charge: number; standardUnits: number; allocation: string; cycle: string; samples: number[]; previousSamples: number[]; reconciled?: boolean; notifications?: boolean; permissions?: string }

export const shift = (days = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export const today = shift()
export const start = shift(-29)
export const inCycle = (e: Entry) => e.date >= start && e.date <= today
export const dateText = (date: string, year = false) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) })
export const unit = (value: number) => value.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const money = (value: number, currency = 'NGN', precise = false) => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: precise ? 2 : 0, minimumFractionDigits: precise ? 2 : 0 }).format(value)
export const total = (values: (number | undefined)[]) => values.reduce<number>((a, b) => a + (b ?? 0), 0)
export const sampleDays = [-28, -23, -19, -14, -10, -5, 0]
export const emptyHouse = (name: string, location: string, meter: string, currency = 'NGN'): House => ({
  id: crypto.randomUUID(), code: name.split(/\s+/)[0].toUpperCase() + '-DEMO', name, location, currency, meters: [meter],
  members: [{ name: 'Leumas', role: 'Administrator', meter: '', status: 'Active', allocation: 0 }],
  entries: [], charge: 0, standardUnits: 0, allocation: 'Equal split', cycle: 'Every 30 days', samples: [], previousSamples: [],
})
function seed(id: string, name: string, location: string, names: string[], scale: number): House {
  const samples = [1.65, 3.05, 2.6, 4.95, 3.65, 5.35, 2.8].map(n => n * scale)
  const usage = [8.2, 9.6, 6.25].map(n => n * scale)
  return {
    id, name, location, code: `${id.toUpperCase()}-DEMO`, currency: 'NGN', meters: ['Main meter', 'Annex meter'],
    charge: 10000, standardUnits: 26.5, allocation: 'Equal split', cycle: 'Every 30 days', samples,
    previousSamples: [1.8, 2.45, 3.1, 2.35, 4.8, 3.9, 2.6].map(n => n * scale),
    members: ['Leumas', ...names].map((name, i) => ({ name, role: i === 0 ? 'Administrator' : 'Member', meter: i === 2 ? '' : `${name}'s meter`, status: 'Active', allocation: 14.17 * scale, consumed: usage[i], expected: [5250, 5250, 5500][i] * scale })),
    entries: [
      { id: `${id}-r1`, kind: 'Recharge', date: shift(-1), member: names[0], meter: 'Main meter', amount: 10000 * scale, units: 26.5 * scale, method: 'Bank transfer', status: 'Confirmed', reference: 'HM-2401' },
      { id: `${id}-p1`, kind: 'Payment', date: shift(-2), member: 'Leumas', amount: 4000 * scale, method: 'Bank transfer', status: 'Verified' },
      { id: `${id}-m1`, kind: 'Reading', date: shift(-3), member: 'Leumas', meter: "Leumas's meter", units: usage[0], previous: 445.5, current: 445.5 + usage[0], source: 'Manual', status: 'Verified', notes: 'Demo reading included in the usage snapshot.' },
      { id: `${id}-m2`, kind: 'Reading', date: shift(-5), member: names[0], meter: `${names[0]}'s meter`, units: usage[1], previous: 233, current: 233 + usage[1], source: 'Manual', status: 'Verified' },
      { id: `${id}-r2`, kind: 'Recharge', date: shift(-13), member: names[1], meter: 'Main meter', amount: 6000 * scale, units: 16 * scale, method: 'Card', status: 'Confirmed' },
      { id: `${id}-rec`, kind: 'Reconciliation', date: shift(-30), member: 'Leumas', status: 'Awaiting Reconciliation', notes: 'Historical demo snapshot; balances were not finalized.' },
    ],
  }
}
export const demoHouses = [
  seed('lagos', 'Lagos Apartment', 'Lekki, Lagos', ['Tessy', 'Olumide'], 1),
  seed('abuja', 'Abuja Residence', 'Wuse, Abuja', ['Amara', 'Ibrahim'], 0.8),
  seed('family', 'Family House', 'Ibadan, Oyo', ['Ada', 'Tunde'], 1.4),
]
export const joinDemo = seed('garden', 'Garden Court', 'Yaba, Lagos', ['Dami', 'Nora'], 1.2)
joinDemo.members[0].role = 'Member'

export function snapshot(h: House) {
  const cycle = h.entries.filter(inCycle)
  const recharges = cycle.filter(e => e.kind === 'Recharge' && e.status === 'Confirmed')
  const paid = (name: string) => total(cycle.filter(e => e.kind === 'Payment' && e.status === 'Verified' && e.member === name).map(e => e.amount))
  const purchased = total(recharges.map(e => e.units))
  const hasUsage = h.samples.length > 0
  const usage = total(h.samples)
  const me = h.members.find(m => m.name === 'Leumas')
  return { paid, purchased, hasUsage, usage, me, spending: total(recharges.map(e => e.amount)), remaining: purchased - usage, owed: me?.expected === undefined ? undefined : Math.max(0, me.expected - paid('Leumas')) }
}
