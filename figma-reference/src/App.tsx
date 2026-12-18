import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { dateText, demoHouses, emptyHouse, inCycle, joinDemo, money, sampleDays, shift, snapshot, start, today, total, unit, type Entry, type House, type Kind, type Member } from './housemeter'

const paths: Record<string, ReactNode> = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  reading: <><path d="M4.5 19a9 9 0 1 1 15 0Z"/><path d="m12 15 4-5M7 12h.01M12 7h.01M17 12h.01"/></>,
  recharge: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  payment: <><path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v2m-18-5v12a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-3"/><path d="M21 11h-5a2.5 2.5 0 0 0 0 5h5zM16 13.5h.01"/></>,
  reconciliation: <><path d="M8 3h8l4 4v14H4V3h4ZM8 11h8m-8 5h8m0-13v5h4"/></>,
  history: <><path d="M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7m2-5v5l3 2"/></>,
  members: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-14a3 3 0 0 1 0 6m4 8v-2a4 4 0 0 0-3-3.9"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-2 1-3-.5-2 3.5L4 12l-2 2 2 3.5 3-.5 2 1 1 3h4l1-3 2-1 3 .5 2-3.5-2-2 2-2-2-3.5-3 .5-2-1-1-3z"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4m.1 3h.01"/></>,
  house: <path d="m3 10 9-7 9 7v10H3zm6 10v-6h6v6"/>,
  chevrons: <path d="m9 10 3-3 3 3m-6 4 3 3 3-3"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></>,
  chart: <><path d="M4 4v16h16M8 15l4-5 3 2 5-6"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  collapse: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-11-3 3 3 3"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  moon: <path d="M20 15.3A8.5 8.5 0 0 1 8.7 4 8.5 8.5 0 1 0 20 15.3Z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></>,
  link: <path d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m4 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>,
}
function Icon({ name, size = 19, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] ?? paths.info}</svg>
}
function Brand({ compact = false }: { compact?: boolean }) {
  return <span className="inline-flex items-center gap-2.5 text-[21px] font-[800] tracking-[-.055em]"><span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#075c43] text-white"><svg aria-hidden="true" viewBox="0 0 36 36" width="29" height="29" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 16 10-8 10 8v11H8z"/><path d="M12 21h3l2-4 3 7 2-3h2" stroke="#a4efc9"/></svg></span>{!compact && <span>House<span className="text-green">Meter</span></span>}</span>
}
const panel = 'rounded-2xl border border-line bg-panel shadow-[0_2px_5px_#142b2105]'
const ctl = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors duration-150'
const primary = `${ctl} bg-[#087552] text-white hover:bg-[#065e43] disabled:bg-soft disabled:text-muted`
const outline = `${ctl} border border-line bg-panel text-ink hover:bg-soft`
const quiet = `${ctl} text-green hover:bg-mint`
const iconBtn = 'relative inline-grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink transition-colors'
const field = 'min-h-11 w-full min-w-0 rounded-[10px] border border-line bg-panel px-3 text-sm text-ink placeholder:text-muted transition-colors hover:border-green/55 focus:border-green focus:outline-green'
const nav = [
  ['Overview', 'overview'], ['Meter Readings', 'reading'], ['Recharges', 'recharge'], ['Payments', 'payment'], ['Reconciliation', 'reconciliation'], ['History', 'history'],
  ['Members', 'members'], ['Settings', 'settings'], ['Help', 'help'],
] as const
type Page = typeof nav[number][0]
type Screen = 'app' | 'landing' | 'signin' | 'signup' | 'forgot' | 'reset' | 'verify' | 'invitation' | 'onboarding'
type ModalState = null | { type: 'entry'; kind: 'Reading' | 'Payment' | 'Recharge' } | { type: 'details'; id: string } | { type: 'create' | 'join' | 'houses' | 'more' | 'notifications' | 'invite' | 'confirm' } | { type: 'member'; name: string }
const kindIcon: Record<Kind, string> = { Recharge: 'recharge', Payment: 'payment', Reading: 'reading', Reconciliation: 'reconciliation', Adjustment: 'settings' }
const statusTone = (status: string) => ['Verified', 'Confirmed', 'Active', 'Paid', 'Overpaid'].includes(status) ? 'bg-mint text-green' : /pending|awaiting|outstanding|estimated|partial|review/i.test(status) ? 'bg-sand text-amber' : 'bg-soft text-muted'
function Badge({ children }: { children: string }) {
  return <span className={`inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(children)}`}>{children}</span>
}
function Avatar({ name, index = 0 }: { name: string; index?: number }) {
  const shades = ['bg-[#e1f3e9] text-[#106443]', 'bg-[#f2eaff] text-[#61429d]', 'bg-[#ffeed9] text-[#8c490a]', 'bg-[#e4f0ff] text-[#265689]']
  return <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${shades[index % shades.length]}`}>{name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()}</span>
}
function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="grid min-w-0 content-start gap-1.5 font-semibold"><span>{label}</span>{children}{hint && <span className="font-normal text-muted">{hint}</span>}</label>
}
function Empty({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="grid justify-items-center gap-3 px-5 py-13 text-center"><span className="grid size-12 place-items-center rounded-xl bg-mint text-green"><Icon name="house" size={23}/></span><h3 className="text-lg font-bold">{title}</h3><p className="max-w-sm text-muted">{text}</p>{action && <button className={primary} onClick={onAction}>{action}</button>}</div>
}
function Dialog({ title, subtitle, close, children, icon }: { title: string; subtitle?: string; close: () => void; children: ReactNode; icon?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-line bg-panel p-0 text-ink shadow-2xl backdrop:bg-[#101828]/45 sm:inset-0 sm:m-auto sm:h-fit sm:w-[min(94vw,550px)] sm:rounded-2xl">
    <section><div className="flex items-start justify-between gap-2 border-b border-line bg-soft px-4 py-4 sm:px-6 sm:py-5"><div className="flex min-w-0 items-center gap-3">{icon && <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-panel text-green"><Icon name={icon} size={21}/></span>}<div className="min-w-0"><h2 id={id} className="text-xl font-bold tracking-[-.035em]">{title}</h2>{subtitle && <p className="mt-0.5 text-muted">{subtitle}</p>}</div></div><button className={iconBtn} onClick={close} aria-label="Close dialog"><Icon name="close"/></button></div><div className="px-4 py-5 sm:p-6">{children}</div></section>
  </dialog>
}
function Waves() {
  return <svg aria-hidden="true" viewBox="0 0 205 145" className="pointer-events-none absolute -right-8 -bottom-5 h-[125%] w-[75%] max-w-56 text-[#7bdab0]/25" fill="none">{Array.from({ length: 10 }, (_, i) => <path key={i} stroke="currentColor" strokeWidth=".85" d={`M${50+i*8} 155 C${38+i*8} ${101-i*3}, ${159+i*3} ${115-i*9}, ${169+i*4} -15`}/>)}</svg>
}
function MeterDial({ remaining, purchased }: { remaining: number | undefined; purchased: number }) {
  const percent = remaining === undefined || purchased <= 0 ? undefined : Math.max(0, Math.min(100, Math.round(remaining / purchased * 100)))
  return <div aria-hidden="true" className="relative aspect-[1.12] w-[88px] shrink-0 self-center min-[375px]:w-[108px] sm:w-[138px]">
    <svg viewBox="0 0 150 134" className="size-full" fill="none"><path d="M25 112a64 64 0 1 1 100 0" stroke="#d4ffec" strokeOpacity=".18" strokeDasharray="1 4"/>{Array.from({ length: 29 }, (_, i) => <path key={i} d={i % 7 === 0 ? 'M75 22v15' : 'M75 22v11'} transform={`rotate(${i * 9 - 126} 75 76)`} stroke={percent !== undefined && i / 28 < percent / 100 ? '#a9f1cd' : '#518975'} strokeWidth={i % 7 === 0 ? 3 : 2} strokeLinecap="round"/>)}</svg>
    <div className="absolute inset-x-0 top-[44%] text-center"><span className="block text-xl leading-none font-[750] tracking-tight text-white sm:text-[29px]">{percent === undefined ? '—' : `${percent}%`}</span><span className="text-sm text-[#cef2e2]">{percent === undefined ? 'Pending' : 'Remaining'}</span></div>
  </div>
}
function ElectricityCard({ remaining, purchased }: { remaining: number | undefined; purchased: number }) {
  return <section className="relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-2xl border border-[#135e49] bg-[#094b3a] px-4 py-4 text-white shadow-[0_8px_20px_#0a48331a] sm:gap-3 sm:px-6">
    <Waves/>
    <div className="relative min-w-0"><div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#e3f6ed]"><h3 className="font-semibold">Remaining electricity</h3><span className="rounded-full bg-[#c5f4dc] px-2 py-0.5 text-xs font-bold text-[#124a35]">{remaining === undefined ? 'Pending reading' : 'Estimated'}</span></div>
    <p className="mt-2 text-[37px] leading-none font-[750] tracking-[-.065em] tabular-nums sm:text-[52px]">{remaining === undefined ? '—' : unit(remaining)}{remaining !== undefined && <span className="ml-1.5 text-base font-semibold tracking-normal text-[#c9ecdd]">kWh</span>}</p>
    <p className="mt-2 text-[#cef2e2]">{remaining === undefined ? 'Awaiting household readings' : `Of ${unit(purchased)} kWh purchased this cycle`}</p></div>
    <MeterDial remaining={remaining} purchased={purchased}/>
  </section>
}
function Metric({ title, value, suffix, footer, icon, feature = false, warning = false }: { title: string; value: string; suffix?: string; footer: string; icon: string; feature?: boolean; warning?: boolean }) {
  return <div className={`${panel} relative min-w-0 overflow-hidden p-4 sm:p-[18px] ${feature ? 'border-[#095740]! bg-[#095740]! text-white' : ''}`}>
    {feature && <Waves/>}
    <div className="relative"><div className="flex items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-[9px] ${feature ? 'bg-white/13 text-[#bff2d9]' : warning ? 'bg-sand text-amber' : 'bg-mint text-green'}`}><Icon name={icon} size={18}/></span><h3 className={`font-semibold leading-tight ${feature ? 'text-[#e0f6eb]' : 'text-muted'}`}>{title}</h3></div>
    <div className="mt-3.5 text-[27px] leading-tight font-[750] tracking-[-.055em] tabular-nums sm:text-[34px]">{value}{suffix && value !== '—' && <span className={`ml-1.5 text-sm font-semibold tracking-normal ${feature ? 'text-[#c4efdc]' : 'text-muted'}`}>{suffix}</span>}</div>
    <p className={`mt-1.5 text-sm ${feature ? 'text-[#d2eee1]' : warning ? 'text-amber' : 'text-muted'}`}>{footer}</p></div>
  </div>
}
function Plot({ h }: { h: House }) {
  const [period, setPeriod] = useState('Current cycle')
  const [from, setFrom] = useState(start)
  const [to, setTo] = useState(today)
  const [active, setActive] = useState<number | null>(null)
  const gradient = useId()
  const current = h.samples.map((value, i) => ({ value, date: shift(sampleDays[i]) }))
  const previous = h.previousSamples.map((value, i) => ({ value, date: shift(sampleDays[i] - 30) }))
  const series = period === 'Current cycle' ? current : period === 'Previous cycle' ? previous : [...previous, ...current].filter(p => p.date >= from && p.date <= to)
  const top = Math.max(6, Math.ceil(Math.max(0, ...series.map(p => p.value)) / 2) * 2)
  const y = (n: number) => 147 - n / top * 140
  const pts = series.map((p, i) => [series.length === 1 ? 320 : i / (series.length - 1) * 640, y(p.value)])
  const line = pts.map(([x, py], i) => {
    if (!i) return `M${x},${py}`
    const [prevX, prevY] = pts[i-1]
    const mid = (prevX + x) / 2
    return `C${mid},${prevY} ${mid},${py} ${x},${py}`
  }).join(' ')
  const index = active !== null && series[active] ? active : null
  return <section className={`${panel} min-w-0 p-4 sm:p-5`}>
    <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-[18px] font-bold tracking-tight">Electricity consumption</h2><p className="mt-1 text-muted">Track how your household uses electricity.</p></div>
    <select aria-label="Chart period" value={period} onChange={e => { setPeriod(e.target.value); setActive(null) }} className={`${field} w-auto!`}><option>Current cycle</option><option>Previous cycle</option><option>Custom period</option></select></div>
    {period === 'Custom period' && <div className="mt-3 grid grid-cols-1 gap-2 min-[390px]:grid-cols-2"><Field label="From"><input type="date" className={field} value={from} onChange={e => { setFrom(e.target.value); setActive(null) }}/></Field><Field label="To"><input type="date" className={field} value={to} onChange={e => { setTo(e.target.value); setActive(null) }}/></Field></div>}
    {series.length ? <>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-[26px] leading-tight font-[750] tracking-[-.05em] tabular-nums">{unit(index === null ? total(series.map(p => p.value)) : series[index].value)} <span className="text-sm font-semibold tracking-normal text-muted">kWh</span></span><span className="text-muted" aria-live="polite">{index === null ? 'Total consumption' : dateText(series[index].date, true)}</span></div>
      <div className="mt-4 flex gap-2"><div className="relative h-[152px] w-8 shrink-0 text-xs text-muted">{[top, top * 2 / 3, top / 3, 0].map((v, i) => <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: y(v) }}>{Number(v.toFixed(1))}</span>)}</div><div className="relative h-[152px] min-w-0 flex-1">
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 640 152" preserveAspectRatio="none"><defs><linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#24ac78" stopOpacity=".23"/><stop offset="1" stopColor="#24ac78" stopOpacity=".025"/></linearGradient></defs>
        {[0,1,2,3].map(i => <path key={i} d={`M0 ${7+i*140/3}H640`} className="stroke-line" strokeDasharray="4 4" vectorEffect="non-scaling-stroke"/>)}
        {pts.length > 1 && <><path d={`${line} L640,147 H0 Z`} fill={`url(#${gradient})`}/><path d={line} fill="none" stroke="#15976b" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></>}
        {index !== null && <path d={`M${pts[index][0]},7V147`} stroke="#15976b" strokeDasharray="3 4" vectorEffect="non-scaling-stroke"/>}
      </svg>
      {series.map((p, i) => <button key={p.date} aria-label={`${dateText(p.date)}: ${unit(p.value)} kilowatt hours`} aria-pressed={index === i} onFocus={() => setActive(i)} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} onKeyDown={e => { if (e.key === 'Escape') setActive(null) }} className="absolute grid h-11 place-items-center rounded-md" style={{ left: `${pts[i][0] / 6.4}%`, top: pts[i][1], transform: 'translate(-50%, -50%)', width: `min(44px, ${100 / series.length}%)` }}><span className={`size-2 rounded-full border-2 border-panel bg-[#15976b] ring-1 ring-[#15976b] ${index === i ? 'scale-150' : ''}`}/></button>)}
      {index !== null && <span aria-hidden="true" className="pointer-events-none absolute z-10 w-26 -translate-x-1/2 rounded-lg border border-line bg-panel px-2 py-1.5 text-center shadow-md" style={{ left: `clamp(52px, ${pts[index][0]/6.4}%, calc(100% - 52px))`, top: pts[index][1] > 69 ? pts[index][1] - 58 : pts[index][1] + 14 }}><strong className="block text-sm tabular-nums">{unit(series[index].value)} kWh</strong><span className="text-xs text-muted">{dateText(series[index].date)}</span></span>}</div></div>
      <div className="ml-10 mt-1 flex justify-between gap-2 text-xs text-muted">{series.filter((_, i) => series.length <= 3 || [0, Math.floor(series.length / 4), Math.floor(series.length / 2), Math.floor(series.length * 3 / 4), series.length - 1].includes(i)).map(p => <span key={p.date} className={series.length > 4 && p !== series[0] && p !== series[Math.floor(series.length / 2)] && p !== series[series.length - 1] ? 'hidden sm:inline' : ''}>{dateText(p.date)}</span>)}</div>
      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted"><span className="size-2 rounded-full bg-[#15976b]"/> Household usage <span aria-hidden="true">·</span> Estimated</div>
    </> : <Empty title={period === 'Custom period' && from > to ? 'Check the date range' : 'No usage in this period'} text="Choose another period or submit a reading to start tracking usage."/>}
  </section>
}
function MyElectricity({ h, go }: { h: House; go: () => void }) {
  const s = snapshot(h)
  const m = s.me
  const rows = [['Allocated to me', m?.allocation ? `${unit(m.allocation)} kWh` : '—'], ['My consumption', m?.consumed === undefined ? '—' : `${unit(m.consumed)} kWh`], ['Unused allocation', m?.consumed === undefined ? '—' : `${unit(Math.max(0, m.allocation - m.consumed))} kWh`], ['My contributions', money(s.paid('Leumas'), h.currency)]]
  return <section className={`${panel} min-w-0 p-4 sm:p-5`}><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-mint text-green"><Icon name="recharge"/></span><div><h2 className="text-[18px] font-bold tracking-tight">My Electricity</h2><p className="text-muted">Your personal snapshot</p></div></div>
    {m?.consumed !== undefined && m.allocation > 0 && <div className="mt-5 h-2 overflow-hidden rounded-full bg-mint" role="progressbar" aria-label="Share of personal allocation used" aria-valuenow={Math.min(100, Math.round(m.consumed / m.allocation * 100))}><div className="h-full rounded-full bg-[#13956a]" style={{ width: `${Math.min(100, m.consumed / m.allocation * 100)}%` }}/></div>}
    <dl className="mt-3 divide-y divide-line">{rows.map(([label, value]) => <div className="flex items-center justify-between gap-2 py-2.5" key={label}><dt className="text-muted">{label}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd></div>)}</dl>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-sand px-3 py-2.5 text-amber"><span className="font-semibold">{s.owed === undefined ? 'Awaiting reconciliation' : s.owed > 0 ? 'Estimated outstanding' : 'No estimated balance due'}</span>{s.owed !== undefined && <span className="text-lg font-bold tracking-tight tabular-nums">{money(s.owed, h.currency)}</span>}</div>
    <button onClick={go} className={`${quiet} mt-1 w-full`}>View my payments <Icon name="arrow" size={16}/></button>
  </section>
}
const entryName: Record<Kind, string> = { Recharge: 'Electricity recharge', Payment: 'Contribution payment', Reading: 'Meter reading', Reconciliation: 'Cycle reconciliation', Adjustment: 'Record adjustment' }
function Entries({ entries, h, open, empty, detailed = false }: { entries: Entry[]; h: House; open: (id: string) => void; empty: ReactNode; detailed?: boolean }) {
  if (!entries.length) return <>{empty}</>
  return <div className="divide-y divide-line">{detailed && <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1fr_1.15fr_1.2fr_20px] gap-3 bg-soft px-5 py-2.5 font-semibold text-muted lg:grid"><span>Transaction</span><span>Date</span><span>Member</span><span>Amount / units</span><span>Status</span></div>}
    {entries.map(e => <button key={e.id} onClick={() => open(e.id)} className={`grid w-full items-center gap-x-2 gap-y-2 px-4 py-3 text-left transition-colors hover:bg-soft sm:px-5 ${detailed ? 'grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1.15fr_1.2fr_20px] lg:gap-3' : 'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_auto_minmax(95px,auto)_20px] md:gap-5'}`}>
      <span className="flex min-w-0 items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${e.kind === 'Payment' ? 'bg-sand text-amber' : 'bg-mint text-green'}`}><Icon name={kindIcon[e.kind]} size={17}/></span><span className="min-w-0"><span className="block font-semibold">{entryName[e.kind]}</span><span className={`block text-muted ${detailed ? 'lg:hidden' : ''}`}>{e.member} · {dateText(e.date)}</span>{detailed && e.meter && <span className="hidden text-muted lg:block">{e.meter}</span>}</span></span>
      {detailed && <><span className="hidden text-muted lg:block">{dateText(e.date)}</span><span className="hidden text-muted lg:block">{e.member}</span></>}
      <span className="text-right font-semibold tabular-nums lg:text-left">{e.amount === undefined ? e.units === undefined ? '—' : `${unit(e.units)} kWh` : money(e.amount, h.currency)}{e.amount !== undefined && e.units !== undefined && <span className="block font-medium text-muted">{unit(e.units)} kWh</span>}</span>
      <span className={`col-start-1 pl-11.5 ${detailed ? 'lg:col-auto lg:pl-0' : 'md:col-auto md:pl-0'}`}><Badge>{e.status}</Badge></span><Icon name="right" size={16} className={`hidden text-muted ${detailed ? 'lg:block' : 'md:block'}`}/>
    </button>)}</div>
}
function Overview({ h, go, action, open }: { h: House; go: (p: Page) => void; action: (kind: 'Reading' | 'Recharge' | 'Payment') => void; open: (id: string) => void }) {
  const s = snapshot(h)
  const entries = [...h.entries].sort((a,b) => b.date.localeCompare(a.date))
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-green"><span className="size-2 rounded-full bg-[#169c70]"/>{h.name}<span className="font-normal text-muted">· Demo workspace</span></div><h1 className="text-[29px] leading-tight font-[750] tracking-[-.055em] sm:text-[36px]">Good morning, Leumas</h1><p className="mt-1.5 text-[15px] text-muted">Here's what's happening with your electricity.</p></div><span className={`${outline} cursor-default`}><Icon name="calendar" size={17}/>{dateText(start)} – {dateText(today, true)}</span></div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[17px] font-bold tracking-tight">Household at a glance</h2><span className="text-muted">Current billing cycle</span></div>
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
      <ElectricityCard remaining={s.hasUsage ? s.remaining : undefined} purchased={s.purchased}/>
      <div className={`${panel} grid min-[390px]:grid-cols-2 divide-line min-[390px]:divide-x max-[389px]:divide-y`}>
        {[{ title: 'Household consumption', icon: 'chart', amount: s.hasUsage ? unit(s.usage) : '—', suffix: s.hasUsage ? 'kWh' : '', caption: s.hasUsage ? 'Estimated usage' : 'Pending reading' }, { title: 'Total recharge spending', icon: 'payment', amount: money(s.spending, h.currency), caption: `${h.entries.filter(e => inCycle(e) && e.kind === 'Recharge' && e.status === 'Confirmed').length} confirmed this cycle` }].map(metric => <div className="min-w-0 self-stretch p-4 sm:p-5" key={metric.title}><div className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name={metric.icon} size={16}/></span><h3 className="font-semibold leading-tight text-muted">{metric.title}</h3></div><p className="mt-2.5 text-[29px] leading-tight font-[750] tracking-[-.05em] tabular-nums">{metric.amount}{metric.suffix && <span className="ml-1 text-sm font-semibold tracking-normal text-muted">{metric.suffix}</span>}</p><p className="mt-1 text-muted">{metric.caption}</p></div>)}
      </div>
    </div>
    <div className="my-5 flex flex-wrap items-center gap-2.5"><span className="mr-1 w-full font-semibold text-muted sm:w-auto">Quick actions</span><button className={primary} onClick={() => action('Reading')}><Icon name="plus" size={17}/>Record reading</button><button className={outline} onClick={() => action('Recharge')}><Icon name="recharge" size={17}/>Add recharge</button><button className={outline} onClick={() => action('Payment')}><Icon name="payment" size={17}/>Record payment</button></div>
    <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]"><Plot key={h.id} h={h}/><MyElectricity h={h} go={() => go('Payments')}/></div>
    <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
      <section className={panel}><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4 sm:px-5"><div><h2 className="text-[18px] font-bold tracking-tight">Recent activity</h2><p className="mt-1 text-muted">The latest updates across your household.</p></div><button className={quiet} onClick={() => go('History')}>View history <Icon name="arrow" size={16}/></button></div><Entries h={h} entries={entries.slice(0, 5)} open={open} empty={<Empty title="No activity yet" text="Your household’s readings, recharges and contributions will show up here."/>}/></section>
      <section className={`${panel} p-4 sm:p-5`}><h2 className="text-[18px] font-bold tracking-tight">Member consumption</h2><p className="mt-1 text-muted">Usage against each member’s allocation.</p><ul className="mt-2 divide-y divide-line">{h.members.filter(m => m.status === 'Active').map((m,i) => <li key={m.name} className="py-3"><div className="flex items-center gap-2"><Avatar name={m.name} index={i}/><div className="min-w-0 flex-1"><strong>{m.name}</strong><p className="text-muted">{m.consumed === undefined ? 'Pending reading' : `${unit(m.consumed)} / ${unit(m.allocation)} kWh used`}</p>{m.consumed !== undefined && <p className="text-muted">{unit(Math.abs(m.allocation - m.consumed))} kWh {m.allocation >= m.consumed ? 'left' : 'over'} · Estimated</p>}</div></div>{m.consumed !== undefined && m.allocation > 0 && <div aria-hidden="true" className="mt-2 h-1.5 rounded-full bg-mint"><div className="h-full rounded-full bg-[#15976b]" style={{ width: `${Math.min(100, m.consumed / m.allocation * 100)}%` }}/></div>}</li>)}</ul><button className={quiet} onClick={() => go('Reconciliation')}>See breakdown <Icon name="arrow" size={16}/></button></section>
    </div>
  </>
}
const actions = { Reading: 'Submit reading', Recharge: 'Add recharge', Payment: 'Record payment' } as const
type ActionKind = keyof typeof actions
function Heading({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-[30px] font-[750] tracking-[-.05em] sm:text-4xl">{title}</h1><p className="mt-1 text-[15px] text-muted">{subtitle}</p></div>{children}</div>
}
function Ledger({ page, h, action, open, message }: { page: 'History' | 'Meter Readings' | 'Payments' | 'Recharges'; h: House; action: (k: ActionKind) => void; open: (id: string) => void; message: (s: string) => void }) {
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
  const subtitles = { 'Meter Readings': 'Track household and individual meter readings for this billing cycle.', Recharges: 'Keep a clear record of electricity purchases and actual units received.', Payments: 'See who has contributed and what’s still to be settled.', History: 'A single record of everything that’s happened in this household.' }
  const amount = (n: number) => money(n, h.currency)
  const estimate = (n?: number) => n === undefined ? '—' : amount(n)
  const summaries = k === 'Recharge' ? [['Recharge spending', amount(s.spending)], ['Units purchased', `${unit(s.purchased)} kWh`], ['Confirmed this cycle', String(h.entries.filter(e => inCycle(e) && e.kind === k && e.status === 'Confirmed').length)]] : k === 'Payment' ? [['My contributions', amount(s.paid('Leumas'))], ['My expected contribution', estimate(s.me?.expected)], ['My outstanding balance', estimate(s.owed)], ['My available credit', estimate(s.me?.expected === undefined ? undefined : Math.max(0, s.paid('Leumas') - s.me.expected))]] : []
  return <><Heading title={page} subtitle={subtitles[page]}>{k ? <button className={primary} onClick={() => action(k)}><Icon name="plus" size={17}/>{actions[k]}</button> : <button className={outline} onClick={() => message('Export is a preview only. No file was created.')}><Icon name="download" size={17}/>Export</button>}</Heading>
    {!!summaries.length && <div className={`mb-5 grid gap-3 min-[375px]:grid-cols-2 ${k === 'Payment' ? 'xl:grid-cols-4' : 'lg:grid-cols-3'}`}>{summaries.map(([title, value], i) => <Metric key={title} title={title} value={value} footer={k === 'Payment' && i > 0 ? 'Awaiting reconciliation' : 'Current cycle · Confirmed records'} icon={kindIcon[k!]} feature={i === 0}/>)}</div>}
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
function NumberField({ label, suffix, value, set, min = 0, invalid }: { label: string; suffix: string; value: string; set: (value: string) => void; min?: number; invalid?: string }) {
  return <Field label={label}><span className="relative block"><input className={`${field} min-h-12 pr-17 tabular-nums`} required type="number" inputMode="decimal" min={min} step="0.01" value={value} onChange={e => set(e.target.value)} placeholder="0.00" aria-invalid={invalid ? true : undefined} aria-describedby={invalid}/><span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md bg-soft px-2 py-0.5 font-medium text-muted">{suffix}</span></span></Field>
}
function LivePreview({ title, value, hint }: { title: string; value: string; hint: string }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-green/20 bg-mint p-3 text-green" aria-live="polite"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-panel"><Icon name="chart" size={18}/></span><div className="min-w-0 flex-1"><p className="font-bold">{title}</p><p>{hint}</p></div><strong className="ml-auto text-[18px] tracking-tight tabular-nums">{value}</strong></div>
}
function EntryForm({ h, kind, save }: { h: House; kind: ActionKind; save: (entry: Entry) => void }) {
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
function Reconcile({ h, confirm }: { h: House; confirm: () => void }) {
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
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><Metric title="Total units purchased" value={unit(s.purchased)} suffix="kWh" footer={`${dateText(start)} – ${dateText(today)}`} icon="recharge" feature/><Metric title="Total units consumed" value={s.hasUsage ? unit(s.usage) : '—'} suffix="kWh" footer="Estimated household usage" icon="chart"/><Metric title="Remaining household units" value={s.hasUsage ? unit(s.remaining) : '—'} suffix="kWh" footer="Awaiting reconciliation" icon="reading" warning/></div>
    <div className={`${panel} mb-5 p-4 sm:p-5`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Cycle review</h2><Badge>{h.reconciled ? 'Review recorded' : 'Awaiting Reconciliation'}</Badge></div><div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{steps.map(([title], i) => <button key={title} aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)} className={`${ctl} justify-start! text-left ${step === i ? 'bg-mint text-green' : 'bg-soft text-muted'}`}><span>{i+1}.</span>{title}</button>)}</div><p className="rounded-lg bg-sand p-3 text-amber">{steps[step][1]}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => setStep(step-1)} disabled={!step} className={`${outline} disabled:text-muted`}>Back</button>{step < 5 ? <button className={primary} onClick={() => setStep(step+1)}>Continue <Icon name="arrow" size={16}/></button> : <><button className={primary} onClick={confirm} disabled={h.reconciled}>Record review</button><button className={outline} disabled>Finalize reconciliation</button></>}</div></div>
    <section className={panel}><div className="p-5"><h2 className="text-lg font-bold">Member breakdown</h2><p className="mt-1 text-muted">Illustrative allocations and balances. Only confirmed contributions are reflected as paid.</p></div><div className="divide-y divide-line border-t border-line">{h.members.map((m,i) => { const paid = s.paid(m.name); const bal = m.consumed === undefined ? undefined : m.allocation - m.consumed; return <details key={m.name} className="px-4 sm:px-5"><summary className="flex min-h-14 flex-wrap items-center gap-2 py-2"><Avatar name={m.name} index={i}/><strong className="mr-auto">{m.name}</strong><Badge>{m.consumed === undefined ? 'Pending Reading' : 'Estimated'}</Badge><Icon name="down" size={16}/></summary><dl className="grid grid-cols-2 gap-3 pb-4 sm:grid-cols-3 xl:grid-cols-6">{[['Allocated units', `${unit(m.allocation)} kWh`], ['Consumed units', m.consumed === undefined ? '—' : `${unit(m.consumed)} kWh`], ['Unit balance', bal === undefined ? '—' : `${bal < 0 ? '−' : '+'}${unit(Math.abs(bal))} kWh`], ['Expected contribution', m.expected === undefined ? '—' : money(m.expected, h.currency)], ['Amount paid', money(paid,h.currency)], ['Outstanding / credit', m.expected === undefined ? '—' : `${money(Math.abs(m.expected-paid),h.currency)} ${m.expected < paid ? 'credit' : 'due'}`]].map(([label,value]) => <div key={label} className="rounded-lg bg-soft p-2.5"><dt className="text-muted">{label}</dt><dd className="mt-1 font-semibold tabular-nums">{value}</dd></div>)}</dl><p className="pb-4 text-muted">Unit balance is allocated minus consumed. Estimated money due is expected contribution minus verified payments.</p></details> })}</div></section></>
}
function HouseForm({ save }: { save: (h: House) => void }) {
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
function JoinForm({ join }: { join: (h: House) => void }) {
  const [code, setCode] = useState('')
  const [preview, setPreview] = useState<House>()
  const [error, setError] = useState(false)
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); if (preview) return join(preview); const found = [...demoHouses,joinDemo].find(h => code.trim().toUpperCase().split(/[/?=#]/).filter(Boolean).at(-1) === h.code); setPreview(found); setError(!found) }}>
    <Field label="Invitation code or link"><input className={field} required value={code} onChange={e => { setCode(e.target.value); setError(false); setPreview(undefined) }} placeholder="GARDEN-DEMO"/></Field>
    <p className="text-muted">Try <strong>GARDEN-DEMO</strong> to preview a household invitation.</p>{error && <p role="alert" className="rounded-lg bg-sand p-3 text-amber">We couldn’t find that demo invitation. Check the code and try again.</p>}{preview && <p className="rounded-lg bg-mint p-3 text-green"><strong>{preview.name}</strong><br/>{preview.location}</p>}<button className={primary}>{preview ? 'Confirm membership' : 'Find household'}</button></form>
}
const faqs = [
  ['What is HouseMeter?', 'HouseMeter puts readings, recharges, and contributions in one place for people sharing prepaid electricity.'],
  ['Can I use it with more than one meter?', 'Yes. Each household can keep separate records for multiple meters, and you can switch between households.'],
  ['What if I don’t have an individual meter?', 'Your consumption stays pending until there is sufficient household meter data for an estimate. Estimates are not treated as verified balances.'],
  ['Does recording a payment buy electricity?', 'No. Payments track contributions. Only confirmed recharges add electricity units to the household inventory.'],
  ['Will this demo save my information?', 'No. This prototype uses sample data and changes reset on reload. No actual account, payment, or electricity purchase is created.'],
]
function Questions() {
  return <div className="divide-y divide-line">{faqs.map(([q,a]) => <details key={q} className="py-1"><summary className="flex min-h-12 items-center justify-between gap-3 font-semibold">{q}<Icon name="down" size={16}/></summary><p className="pb-4 text-muted">{a}</p></details>)}</div>
}
function Landing({ set }: { set: (screen: Screen) => void }) {
  const features = [['reading', 'Track every unit', 'Keep readings for individual and shared meters in one clear record.'], ['chart', 'Split electricity fairly', 'Compare allocated units and actual consumption without spreadsheets.'], ['payment', 'Know who owes what', 'See verified contributions and distinguish them from estimated balances.'], ['house', 'Multiple households, one account', 'Move between properties while keeping payments, people and meters separate.'], ['reconciliation', 'Simple reconciliation', 'Follow a guided review of purchases, readings, allocations and contributions.']]
  return <div className="min-h-dvh bg-canvas"><header className="border-b border-line bg-panel"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-8"><Brand/><div className="flex items-center gap-1"><button className={quiet} onClick={() => set('signin')}>Sign in</button><button className={`${primary} hidden sm:inline-flex`} onClick={() => set('signup')}>Get started free</button></div></div></header>
    <main><section className="mx-auto grid max-w-6xl items-center gap-9 px-4 py-13 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:py-24"><div><p className="mb-3 inline-flex rounded-full bg-mint px-3 py-1.5 font-semibold text-green">Electricity for shared spaces</p><h1 className="text-[clamp(2.45rem,6vw,4.7rem)] leading-[1.04] font-[800] tracking-[-.075em]">Shared electricity.<br/><span className="text-green">Finally simplified.</span></h1><p className="mt-5 max-w-xl text-base leading-relaxed text-muted">Track electricity usage, manage contributions, and settle balances effortlessly. One beautiful workspace for everyone sharing a meter.</p><div className="mt-6 flex flex-wrap gap-2"><button className={primary} onClick={() => set('signup')}>Get Started Free <Icon name="arrow" size={16}/></button><button className={outline} onClick={() => set('app')}>Explore Demo</button></div></div>
    <div className="min-w-0 rounded-[26px] border border-line bg-mint p-3 sm:p-5"><div className={`${panel} p-3 sm:p-4`}><div className="mb-3 flex items-center justify-between gap-2"><Brand compact/><div className="text-right"><strong>Lagos Apartment</strong><p className="text-muted">Live prototype preview</p></div></div><div className="mb-3 grid gap-2 min-[390px]:grid-cols-2"><Metric title="Remaining electricity" value="18.45" suffix="kWh" footer="Estimated this cycle" icon="recharge" feature/><Metric title="My outstanding balance" value="₦1,250" footer="Awaiting reconciliation" icon="payment" warning/></div><Plot h={demoHouses[0]}/></div></div></section>
    <section className="border-y border-line bg-panel"><div className="mx-auto max-w-6xl px-4 py-13 sm:px-8"><h2 className="text-3xl font-[750] tracking-tight">How HouseMeter works</h2><div className="mt-6 grid gap-4 sm:grid-cols-3">{[['Start a household','Create a workspace, set up your meter and invite the people who share it.'],['Record what happens','Log actual recharge units, submit readings and track contributions.'],['Review the cycle','Check measurements, allocations and balances before settling up.']].map(([t,d],i) => <div key={t} className="rounded-xl bg-soft p-5"><span className="font-bold text-green">0{i+1}</span><h3 className="my-2 text-lg font-bold">{t}</h3><p className="text-muted">{d}</p></div>)}</div></div></section>
    <section className="mx-auto max-w-6xl px-4 py-13 sm:px-8"><h2 className="text-3xl font-[750] tracking-tight">One clear view of your electricity</h2><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(([icon,t,d]) => <article key={t} className={`${panel} p-5`}><span className="grid size-10 place-items-center rounded-lg bg-mint text-green"><Icon name={icon}/></span><h3 className="my-2 text-lg font-bold">{t}</h3><p className="text-muted">{d}</p></article>)}</div></section>
    <section className="mx-auto max-w-3xl px-4 pb-13 sm:px-8"><h2 className="mb-4 text-3xl font-[750] tracking-tight">Frequently asked questions</h2><Questions/></section><section className="bg-[#095740] px-4 py-13 text-center text-white"><h2 className="text-3xl font-[750] tracking-tight">Make shared electricity simpler.</h2><p className="mt-2 text-[#d2eee1]">See how HouseMeter could work for your household.</p><button className={`${ctl} mt-5 bg-white text-[#095740] hover:bg-[#d1fae5]`} onClick={() => set('signup')}>Get Started Free <Icon name="arrow" size={16}/></button></section></main>
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-8"><Brand/><span className="text-muted">HouseMeter · Interactive prototype</span></footer></div>
}
function Account({ screen, set, modal }: { screen: Screen; set: (s: Screen) => void; modal: (m: ModalState) => void }) {
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  const [secret, setSecret] = useState('')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const titles: Partial<Record<Screen, string>> = { signin: 'Sign in', signup: 'Create your account', forgot: 'Forgot your password?', reset: 'Reset your password', verify: 'Verify your email', onboarding: 'Welcome to HouseMeter', invitation: 'Accept an invitation' }
  const intros: Partial<Record<Screen, string>> = { signin: 'Welcome back. Open your shared electricity workspace.', signup: 'Set up one place for your readings, recharges and contributions.', forgot: 'Enter a sample email to preview the reset flow.', reset: 'Choose a sample password to finish the reset preview.', verify: 'Preview the final check before setting up your workspace.', onboarding: 'Start a new workspace or join a household you share electricity with.', invitation: 'Check the household name before you accept.' }
  const password = screen === 'signin' || screen === 'signup' || screen === 'reset'
  return <div className="min-h-dvh bg-canvas"><header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 px-4 py-3 sm:px-8"><Brand/><button className={`${quiet} px-2!`} onClick={() => set('landing')}>Back to website</button></header>
  <main className={`${panel} mx-auto my-3 grid w-[calc(100%-2rem)] max-w-[1064px] overflow-hidden sm:my-9 lg:grid-cols-[.94fr_1.06fr]`}>
    <aside className="relative isolate hidden flex-col justify-between gap-9 overflow-hidden bg-[#094b3a] p-9 text-white lg:flex xl:p-11"><Waves/>
      <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-[#538676] px-3 py-1.5 text-sm font-semibold text-[#dbf7e9]"><span className="size-2 rounded-full bg-[#a3e8c3]"/> HOUSEHOLD ENERGY</span><h2 className="mt-6 text-[clamp(2.25rem,4.6vw,3.8rem)] leading-[1.04] font-[750] tracking-[-.065em]">Shared electricity.<br/><span className="text-[#a8efca]">A clearer picture.</span></h2><p className="mt-4 max-w-xs text-base leading-relaxed text-[#d2f0e2]">See what’s left in the meter, what your household has used, and what everyone has contributed.</p></div>
      <div className="relative flex items-center justify-between gap-2 rounded-2xl border border-[#619484] bg-[#123e34] py-2 pl-4 pr-2 xl:pl-5"><div><p className="flex items-center gap-1.5 font-semibold text-[#d6f4e5]"><Icon name="house" size={16}/> Lagos Apartment</p><p className="mt-2 text-3xl font-[750] tracking-tight tabular-nums">18.45 <span className="text-sm font-semibold tracking-normal text-[#d6f4e5]">kWh</span></p><p className="mt-1 text-[#d6f4e5]">Estimated · Demo household</p></div><MeterDial remaining={18.45} purchased={42.5}/></div>
    </aside>
    <section className="mx-auto w-full max-w-xl p-5 sm:p-9 lg:px-11 lg:py-10">
      <div className="mb-4 flex items-center gap-2"><span className="grid size-10 place-items-center rounded-xl bg-mint text-green"><Icon name={screen === 'verify' ? 'mail' : screen === 'onboarding' ? 'house' : screen === 'invitation' ? 'link' : 'lock'}/></span><span className="text-sm font-semibold text-green">Interactive demo</span></div>
      <h1 className="text-[32px] leading-tight font-[750] tracking-[-.055em] sm:text-[38px]">{titles[screen]}</h1><p className="mt-2 text-[15px] leading-relaxed text-muted">{intros[screen]}</p>
      {screen === 'onboarding' ? <div className="mt-6 grid gap-3">{([['Create a household','Set up a meter and a new workspace.','house','create'],['Join a household','Use an invitation from your household.','link','join']] as const).map(([title,copy,icon,type]) => <button key={type} className="flex min-h-16 items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-green hover:bg-mint" onClick={() => modal({ type })}><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name={icon}/></span><span className="min-w-0 flex-1"><strong className="block">{title}</strong><span className="text-muted">{copy}</span></span><Icon name="right" size={17} className="text-green"/></button>)}</div> : screen === 'invitation' ? <button className={`${primary} mt-6 w-full`} onClick={() => modal({ type: 'join' })}>Enter invitation code <Icon name="arrow" size={16}/></button> : screen === 'verify' ? <div className="mt-6 grid gap-3"><p className="rounded-xl bg-mint p-3 text-green">Email verification is simulated. No email was sent.</p><button className={primary} onClick={() => set('onboarding')}>Continue to setup <Icon name="arrow" size={16}/></button></div> : <form className="mt-6 grid gap-4" onSubmit={e => { e.preventDefault(); setBusy(true); timer.current = window.setTimeout(() => { setBusy(false); if (screen === 'forgot' || screen === 'reset') setSent(true); else set(screen === 'signup' ? 'verify' : 'app') }, 450) }}>
        {screen !== 'reset' && !sent && <Field label="Email address"><span className="relative block"><Icon name="mail" size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"/><input required type="email" className={`${field} min-h-12 pl-10`} placeholder="you@example.com" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}/></span></Field>}
        {password && !sent && <Field label={screen === 'reset' ? 'New password' : 'Password'} hint={screen !== 'signin' ? 'Use at least 8 characters. Don’t enter a real password.' : undefined}><span className="relative block"><Icon name="lock" size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"/><input required minLength={8} type={show ? 'text' : 'password'} className={`${field} min-h-12 pr-12 pl-10`} autoComplete={screen === 'signin' ? 'current-password' : 'new-password'} placeholder="Enter a sample password" value={secret} onChange={e => setSecret(e.target.value)}/><button type="button" className={`${iconBtn} absolute top-0.5 right-0.5`} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}><Icon name="eye" size={17}/></button></span></Field>}
        {(screen === 'signin' || screen === 'signup') && <div className="-my-2 flex flex-wrap justify-between gap-x-2"><button type="button" className={`${quiet} px-2!`} onClick={() => { setEmail('demo@example.com'); setSecret('HouseMeterDemo') }}>Use demo details</button>{screen === 'signin' && <button type="button" onClick={() => set('forgot')} className={`${quiet} px-2!`}>Forgot password?</button>}</div>}
        {sent ? <><p role="status" className="flex gap-2 rounded-xl bg-mint p-3 text-green"><Icon name="check" size={17}/>{screen === 'forgot' ? 'Reset request simulated. No email was sent.' : 'Password reset preview complete.'}</p><button type="button" className={primary} onClick={() => set(screen === 'forgot' ? 'reset' : 'signin')}>{screen === 'forgot' ? 'Preview reset screen' : 'Back to sign in'}</button></> : <button className={`${primary} min-h-12`} disabled={busy}>{busy ? 'Please wait…' : screen === 'forgot' ? 'Send demo reset link' : screen === 'reset' ? 'Reset demo password' : titles[screen]}{!busy && <Icon name="arrow" size={17}/>}</button>}
      </form>}
      <div className="mt-4 border-t border-line pt-3"><div className="flex flex-wrap items-center gap-x-1"><span className="text-muted">{screen === 'signin' ? 'New to HouseMeter?' : screen === 'signup' ? 'Already have an account?' : 'Return to the demo'}</span><button className={`${quiet} px-2!`} onClick={() => set(screen === 'signin' ? 'signup' : 'signin')}>{screen === 'signin' ? 'Create an account' : 'Sign in'}</button></div><div className="flex flex-wrap gap-x-2"><button className={`${quiet} px-2!`} onClick={() => set('app')}>Explore demo</button>{screen !== 'invitation' && <button className={`${quiet} px-2!`} onClick={() => set('invitation')}>Have an invitation?</button>}</div><p className="mt-1.5 text-muted">Use sample information only. No real accounts or emails are created.</p></div>
    </section>
  </main></div>
}
function Preferences({ h, admin, dark, toggle, update, notify }: { h: House; admin: boolean; dark: boolean; toggle: () => void; update: (patch: Partial<House>) => void; notify: (s: string) => void }) {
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
export default function App() {
  const [houses, setHouses] = useState(demoHouses)
  const [selected, setSelected] = useState(demoHouses[0].id)
  const [page, setPage] = useState<Page>('Overview')
  const [screen, setScreen] = useState<Screen>(() => window.location.hash === '#welcome' ? 'landing' : 'app')
  const [dark, setDark] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [menu, setMenu] = useState<'house' | 'profile' | null>(null)
  const [modal, setModal] = useState<ModalState>(null)
  const [toast, setToast] = useState('')
  const [seen, setSeen] = useState<string[]>([])
  const menuRef = useRef<HTMLElement>(null)
  const toastRef = useRef<number | undefined>(undefined)
  const h = houses.find(item => item.id === selected) ?? houses[0]
  const admin = h.members.some(m => m.name === 'Leumas' && m.role === 'Administrator' && m.status === 'Active')
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  useEffect(() => () => window.clearTimeout(toastRef.current), [])
  useEffect(() => {
    if (!menu) return
    const pointer = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { menuRef.current?.querySelector<HTMLElement>('button[aria-expanded="true"]')?.focus(); setMenu(null) } }
    window.addEventListener('pointerdown', pointer); window.addEventListener('keydown', key)
    return () => { window.removeEventListener('pointerdown', pointer); window.removeEventListener('keydown', key) }
  }, [menu])
  const notify = (message: string) => { setToast(message); window.clearTimeout(toastRef.current); toastRef.current = window.setTimeout(() => setToast(''), 4700) }
  const close = () => setModal(null)
  const set = (s: Screen) => { setScreen(s); setMenu(null); close(); window.scrollTo(0,0) }
  const go = (p: Page) => { setPage(p); set('app') }
  const update = (fn: (current: House) => House) => setHouses(all => all.map(item => item.id === h.id ? fn(item) : item))
  const select = (id: string) => { setSelected(id); go('Overview') }
  const addHouse = (newHouse: House) => { if (!houses.some(item => item.id === newHouse.id)) setHouses(items => [...items,newHouse]); select(newHouse.id); notify(`${newHouse.name} is open for this demo session.`) }
  const show = (m: ModalState) => { setMenu(null); setModal(m) }
  const action = (kind: ActionKind) => { if (!admin && h.permissions === 'Administrators only') return notify('This household only allows administrators to record entries.'); show({ type: 'entry', kind }) }
  const open = (id: string) => show({ type: 'details', id })
  const toggle = () => setDark(d => !d)
  const switchRow = (item: House) => <button key={item.id} onClick={() => select(item.id)} aria-current={item.id === h.id ? 'true' : undefined} className="flex min-h-12 w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-soft"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name="house" size={17}/></span><span className="min-w-0 flex-1 break-words"><strong className="block">{item.name}</strong><span className="text-muted">{item.location}</span></span>{item.id === h.id && <Icon name="check" size={17} className="text-green"/>}</button>
  const navItem = ([label, icon]: typeof nav[number]) => <button key={label} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined} aria-current={page === label ? 'page' : undefined} onClick={() => go(label)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium transition-colors ${page === label ? 'bg-mint font-semibold text-green' : 'text-muted hover:bg-soft hover:text-ink'} ${collapsed ? 'justify-center' : ''}`}><Icon name={icon}/>{!collapsed && label}</button>
  const entry = modal?.type === 'details' ? h.entries.find(e => e.id === modal.id) : undefined
  const activeMember = modal?.type === 'member' ? h.members.find(m => m.name === modal.name) : undefined
  return <>
  {screen === 'landing' ? <Landing set={set}/> : screen !== 'app' ? <Account key={screen} screen={screen} set={set} modal={show}/> : <div className="min-h-dvh bg-canvas">
    <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-panel transition-[width] duration-200 md:flex ${collapsed ? 'w-[76px]' : 'w-[228px] xl:w-[248px]'}`}><div className={`flex h-[72px] shrink-0 items-center ${collapsed ? 'justify-center' : 'px-6'}`}><button className="inline-flex min-h-11 items-center rounded-lg" aria-label="HouseMeter website" onClick={() => set('landing')}><Brand compact={collapsed}/></button></div>
      <nav aria-label="Workspace pages" className="flex-1 overflow-y-auto px-3 pt-5 xl:px-4">{!collapsed && <p className="mb-2 px-3 text-xs font-bold tracking-[.11em] text-muted uppercase">Workspace</p>}<div className="grid gap-1">{nav.slice(0,6).map(navItem)}</div><div className="my-5 border-t border-line"/>{!collapsed && <p className="mb-2 px-3 text-xs font-bold tracking-[.11em] text-muted uppercase">Manage</p>}<div className="grid gap-1">{nav.slice(6).map(navItem)}</div></nav>
      <div className="shrink-0 border-t border-line p-3">{!collapsed && <div className="mb-2 flex items-center gap-2 px-2 py-1 text-muted"><span className="size-2 rounded-full bg-[#16976a]"/><span>Demo environment</span></div>}<button className={`${ctl} w-full ${collapsed ? 'px-0!' : 'justify-start!'} text-muted hover:bg-soft`} onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}><Icon name="collapse"/>{!collapsed && 'Collapse sidebar'}</button></div>
    </aside>
    <div className={`min-w-0 transition-[padding] duration-200 ${collapsed ? 'md:pl-[76px]' : 'md:pl-[228px] xl:pl-[248px]'}`}>
      <header ref={menuRef} className="sticky top-0 z-20 flex h-[66px] items-center justify-between gap-1.5 border-b border-line bg-panel px-3 sm:gap-3 sm:px-6 md:h-[72px] xl:px-8">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3"><button className="grid min-h-11 shrink-0 place-items-center rounded-lg md:hidden" aria-label="HouseMeter website" onClick={() => set('landing')}><Brand compact/></button>
        <div className="relative min-w-0"><button aria-expanded={menu === 'house'} aria-label={`Switch household, current household ${h.name}`} onClick={() => setMenu(menu === 'house' ? null : 'house')} className="flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-line bg-panel px-2 py-1 text-left hover:bg-soft sm:px-2.5"><span className="hidden size-8 shrink-0 place-items-center rounded-md bg-mint text-green sm:grid"><Icon name="house" size={16}/></span><span className="min-w-0 truncate font-semibold">{h.name}</span><Icon name="chevrons" className="text-muted" size={16}/></button>
        {menu === 'house' && <div className={`${panel} absolute top-full left-0 mt-2 w-[min(260px,calc(100vw-65px))] p-2 shadow-lg`}><p className="px-2 py-1 font-semibold text-muted">Your households</p>{houses.map(switchRow)}<div className="mt-2 grid border-t border-line pt-1">{[['Create new household','create','plus'], ['Join household','join','link'], ['Manage households','houses','settings']].map(([name,type,icon]) => <button onClick={() => show({ type: type as 'create' | 'join' | 'houses' })} key={type} className={`${ctl} justify-start! text-left hover:bg-soft`}><Icon name={icon} size={16}/>{name}</button>)}</div></div>}</div>
        <span className="hidden items-center gap-2 text-muted xl:flex"><Icon name="right" size={14}/>{page}</span></div>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2"><button className={`${iconBtn} hidden sm:inline-grid`} onClick={toggle} aria-pressed={dark} aria-label="Toggle dark mode"><Icon name={dark ? 'sun' : 'moon'}/></button><button className={iconBtn} onClick={() => { setSeen(items => items.includes(h.id) ? items : [...items,h.id]); show({ type:'notifications' }) }} aria-label="Notifications"><Icon name="bell"/>{!seen.includes(h.id) && h.notifications !== false && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-panel bg-[#15976b]"/>}</button>
        <span className="mx-1 hidden h-7 w-px bg-line sm:block"/><div className="relative"><button aria-label="Leumas profile menu" aria-expanded={menu === 'profile'} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg hover:bg-soft sm:px-2" onClick={() => setMenu(menu === 'profile' ? null : 'profile')}><Avatar name="Leumas"/><span className="hidden text-left lg:block"><strong className="block text-sm leading-tight">Leumas</strong><span className="text-sm text-muted">{admin ? 'Administrator' : 'Member'}</span></span><Icon name="down" className="hidden text-muted lg:block" size={14}/></button>
        {menu === 'profile' && <div className={`${panel} absolute top-full right-0 mt-2 grid w-52 p-2 shadow-lg`}><button className={`${ctl} justify-start! hover:bg-soft`} onClick={() => go('Settings')}>Account settings</button><button className={`${ctl} justify-start! hover:bg-soft`} aria-pressed={dark} onClick={toggle}>{dark ? 'Light mode' : 'Dark mode'}</button><button className={`${ctl} justify-start! hover:bg-soft`} onClick={() => set('landing')}>HouseMeter website</button><button className={`${ctl} justify-start! hover:bg-soft`} onClick={() => set('signin')}>Sign-in preview</button></div>}</div></div>
      </header>
      <main key={h.id} className="mx-auto max-w-[1510px] px-4 pt-6 pb-24 sm:px-6 md:pb-8 xl:px-8 xl:pt-7">
        {page === 'Overview' && <Overview h={h} go={go} action={action} open={open}/>}
        {(['History','Meter Readings','Payments','Recharges'] as Page[]).includes(page) && <Ledger key={page} page={page as 'History' | 'Meter Readings' | 'Payments' | 'Recharges'} h={h} action={action} open={open} message={notify}/>}
        {page === 'Reconciliation' && <Reconcile h={h} confirm={() => admin ? show({ type: 'confirm' }) : notify('Only administrators can record a reconciliation review.')}/>}
        {page === 'Members' && <><Heading title="Members" subtitle={`Manage the people sharing electricity at ${h.name}.`}>{admin && <button className={primary} onClick={() => show({ type: 'invite' })}><Icon name="plus" size={17}/>Invite member</button>}</Heading><section className={`${panel} divide-y divide-line`}><div className="px-4 py-4 sm:px-5"><h2 className="text-lg font-bold">Household members</h2><p className="mt-1 text-muted">{h.members.length} {h.members.length === 1 ? 'person' : 'people'} in this workspace</p></div>{h.members.map((m,i) => <div key={m.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto] sm:px-5"><div className="flex min-w-0 items-center gap-2"><Avatar name={m.name} index={i}/><div className="min-w-0 break-words"><strong>{m.name}{m.name === 'Leumas' ? ' (you)' : ''}</strong><p className="text-muted">{m.role}</p></div></div><span className="col-start-1 text-muted sm:col-auto">{m.meter || 'No individual meter'}</span><span className="row-start-1 col-start-2 sm:col-auto sm:row-auto"><Badge>{m.status}</Badge></span>{admin && <button className={quiet} onClick={() => show({ type:'member',name:m.name })}>Manage</button>}</div>)}</section></>}
        {page === 'Settings' && <Preferences h={h} admin={admin} dark={dark} toggle={toggle} update={patch => update(item => ({...item,...patch}))} notify={notify}/>}
        {page === 'Help' && <><Heading title="Help" subtitle="Get to know how HouseMeter handles shared electricity."/><div className={`${panel} p-5`}><Questions/><button className={`${quiet} mt-2`} onClick={() => set('landing')}>Visit HouseMeter website <Icon name="arrow" size={16}/></button></div></>}
      </main>
    </div>
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-panel px-1 pt-1 pb-[max(env(safe-area-inset-bottom),.25rem)] md:hidden">{nav.slice(0,4).map(([label,icon],i) => <button key={label} aria-current={page === label ? 'page' : undefined} onClick={() => go(label)} className={`grid min-h-14 place-content-center justify-items-center gap-0.5 rounded-lg text-sm font-medium ${page === label ? 'bg-mint text-green' : 'text-muted hover:bg-soft'}`}><Icon name={icon} size={18}/>{['Home','Readings','Recharges','Payments'][i]}</button>)}<button onClick={() => show({ type:'more' })} aria-current={nav.slice(4).some(([p]) => p === page) ? 'page' : undefined} className={`grid min-h-14 place-content-center justify-items-center gap-0.5 rounded-lg text-sm font-medium ${nav.slice(4).some(([p]) => p === page) ? 'bg-mint text-green' : 'text-muted hover:bg-soft'}`}><Icon name="more" size={18}/>More</button></nav>
  </div>}
  {modal?.type === 'entry' && <Dialog title={actions[modal.kind]} subtitle={h.name} icon={kindIcon[modal.kind]} close={close}><EntryForm h={h} kind={modal.kind} save={e => { update(item => ({ ...item, entries:[e,...item.entries] })); close(); notify(e.status === 'Estimated' ? 'Estimate recorded in this demo.' : 'Entry recorded in this demo. Pending verification.') }}/></Dialog>}
  {entry && <Dialog title={entryName[entry.kind]} subtitle={h.name} close={close}><Badge>{entry.status}</Badge><dl className="my-3 divide-y divide-line">{([
    ['Date',dateText(entry.date,true)], ['Member',entry.member], ['Meter',entry.meter], ['Amount',entry.amount === undefined ? '' : money(entry.amount,h.currency,true)], ['Units',entry.units === undefined ? '' : `${unit(entry.units)} kWh`], ['Effective unit price',entry.amount !== undefined && entry.units ? `${money(entry.amount/entry.units,h.currency,true)} / kWh` : ''], ['Previous reading',entry.previous === undefined ? '' : `${unit(entry.previous)} kWh`], ['Current reading',entry.current === undefined ? '' : `${unit(entry.current)} kWh`], ['Reading source',entry.source], ['Method',entry.method], ['Reference',entry.reference], ['Notes',entry.notes],
  ]).filter(([,v]) => v).map(([label,v]) => <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-2 py-2.5" key={label}><dt className="text-muted">{label}</dt><dd className="break-words text-right font-semibold">{v}</dd></div>)}</dl><details className="mb-3 rounded-lg bg-soft px-3"><summary className="flex min-h-11 items-center gap-2 font-semibold"><Icon name="history" size={16}/>Correction history</summary><p className="pb-3 text-muted">No corrections have been recorded for this entry.</p></details>
  {admin && entry.status === 'Pending Verification' && <><p className="mb-3 text-muted">{entry.kind === 'Recharge' ? 'Confirming adds the receipt units to household inventory, not to the purchaser’s personal allocation.' : entry.kind === 'Payment' ? 'Verifying adds this payment to confirmed contributions. It does not add electricity units.' : 'Verifying marks this measurement as reviewed. Sample usage and allocations are still estimates.'}</p><button className={`${primary} w-full`} onClick={() => { update(item => ({...item, entries:item.entries.map(e => e.id === entry.id ? {...e,status:e.kind === 'Recharge' ? 'Confirmed' : 'Verified'} : e)})); close(); notify('Record confirmed in this demo session.') }}>{entry.kind === 'Recharge' ? 'Confirm recharge' : 'Verify record'}</button></>}</Dialog>}
  {modal?.type === 'create' && <Dialog title="Create a household" subtitle="Set up a separate workspace for people sharing electricity." icon="house" close={close}><HouseForm save={addHouse}/></Dialog>}
  {modal?.type === 'join' && <Dialog title="Join a household" subtitle="Preview the household before accepting your invitation." icon="link" close={close}><JoinForm join={addHouse}/></Dialog>}
  {modal?.type === 'houses' && <Dialog title="Manage households" subtitle="Choose a workspace. Its data stays separate from your other households." close={close}><div className="grid gap-1">{houses.map(switchRow)}</div><div className="mt-4 flex flex-wrap gap-2"><button className={primary} onClick={() => show({type:'create'})}>Create household</button><button className={outline} onClick={() => show({type:'join'})}>Join household</button></div></Dialog>}
  {modal?.type === 'notifications' && <Dialog title="Notifications" subtitle={h.name} close={close}>{h.notifications === false ? <Empty title="Reminders are off" text="You can enable them in Settings."/> : <div className="flex items-start gap-3 rounded-xl bg-soft p-4"><Icon name="reading" className="text-green"/><div><strong>Check this cycle’s readings</strong><p className="mt-1 text-muted">Review any pending readings before settling shared balances.</p><button className={quiet} onClick={() => go('Meter Readings')}>Open meter readings <Icon name="arrow" size={16}/></button></div></div>}</Dialog>}
  {modal?.type === 'more' && <Dialog title="More" subtitle={h.name} close={close}><div className="grid gap-1">{nav.slice(4).map(([label,icon]) => <button key={label} className={`${ctl} justify-start! hover:bg-soft`} onClick={() => go(label)}><Icon name={icon}/>{label}</button>)}<button className={`${ctl} justify-start! hover:bg-soft`} onClick={toggle} aria-pressed={dark}><Icon name={dark ? 'sun' : 'moon'}/>{dark ? 'Light mode' : 'Dark mode'}</button></div></Dialog>}
  {modal?.type === 'invite' && admin && <Dialog title="Invite a member" subtitle="Add a pending invitation to this demo workspace. No email will be sent." icon="members" close={close}><InviteForm h={h} save={m => { update(item => ({...item,members:[...item.members,m]}));close();notify('Demo invitation created. No email was sent.') }}/></Dialog>}
  {activeMember && admin && <Dialog title={`Manage ${activeMember.name}`} subtitle={h.name} close={close}><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const meter = String(f.get('meter') ?? '').trim(); const role = activeMember.name === 'Leumas' ? activeMember.role : f.get('role') as Member['role']; const status = activeMember.name === 'Leumas' ? activeMember.status : String(f.get('status')); update(item => ({...item, members:item.members.map(m=>m.name===activeMember.name?{...m,meter,role,status}:m)}));close();notify('Membership updated for this session.') }}>
    <Field label="Role"><select className={field} name="role" defaultValue={activeMember.role} disabled={activeMember.name === 'Leumas'}><option>Administrator</option><option>Member</option></select></Field><Field label="Individual meter name"><input className={field} name="meter" defaultValue={activeMember.meter} placeholder="Leave blank if there is no meter"/></Field><Field label="Membership status"><select className={field} name="status" defaultValue={activeMember.status} disabled={activeMember.name === 'Leumas'}><option>Active</option><option>Invited</option><option>Inactive</option></select></Field><button className={primary}>Confirm membership changes</button></form></Dialog>}
  {modal?.type === 'confirm' && <Dialog title="Record this reconciliation review?" subtitle="The review will appear in history. Estimated balances will remain unfinalized." close={close}><div className="flex flex-wrap gap-2"><button className={outline} onClick={close}>Cancel</button><button className={primary} onClick={() => { update(item => ({...item, reconciled:true, entries:[{id:crypto.randomUUID(),kind:'Reconciliation',date:today,member:'Leumas',status:'Review recorded',notes:'Reviewed in the demo; no balances were finalized.'},...item.entries]}));close();notify('Review recorded. Balances remain unfinalized.') }}>Confirm review</button></div></Dialog>}
  <div role="status" aria-live="polite" className="pointer-events-none fixed right-3 bottom-19 left-3 z-40 flex justify-end md:right-6 md:bottom-6">{toast && <div className={`${panel} pointer-events-auto flex max-w-md items-center gap-2 px-3 py-2 shadow-lg`}><Icon name="info" className="text-green"/><span>{toast}</span><button className={iconBtn} aria-label="Dismiss message" onClick={() => setToast('')}><Icon name="close" size={16}/></button></div>}</div>
  </>
}
function InviteForm({ h, save }: { h: House; save: (m: Member) => void }) {
  const [error,setError] = useState('')
  return <form className="grid gap-3" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const name = String(f.get('name') ?? '').trim(); if (!name || h.members.some(m => m.name.toLowerCase() === name.toLowerCase())) return setError('Enter a name that isn’t already on the member list.'); save({name,role:f.get('role') as Member['role'],meter:'',status:'Invited',allocation:0}) }}>
    <Field label="Name"><input required name="name" className={field}/></Field><Field label="Email"><input required name="email" type="email" className={field} placeholder="name@example.com"/></Field><Field label="Role"><select className={field} name="role"><option>Member</option><option>Administrator</option></select></Field>{error && <p role="alert" className="text-amber">{error}</p>}<button className={primary}>Create demo invitation</button>
  </form>
}
