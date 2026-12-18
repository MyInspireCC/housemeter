'use client'

import { useId, useState } from 'react'
import { dateText, money, sampleDays, shift, snapshot, start, today, total, unit, type House } from '@/lib/demo/data'
import { Icon } from '@/components/ui/icons'
import { Empty, Field } from '@/components/ui/primitives'
import { field, panel, quiet } from '@/components/ui/styles'

export function Waves() {
  return <svg aria-hidden="true" viewBox="0 0 205 145" className="pointer-events-none absolute -right-8 -bottom-5 h-[125%] w-[75%] max-w-56 text-[#7bdab0]/25" fill="none">{Array.from({ length: 10 }, (_, i) => <path key={i} stroke="currentColor" strokeWidth=".85" d={`M${50+i*8} 155 C${38+i*8} ${101-i*3}, ${159+i*3} ${115-i*9}, ${169+i*4} -15`}/>)}</svg>
}
export function MeterDial({ remaining, purchased }: { remaining: number | undefined; purchased: number }) {
  const percent = remaining === undefined || purchased <= 0 ? undefined : Math.max(0, Math.min(100, Math.round(remaining / purchased * 100)))
  return <div aria-hidden="true" className="relative aspect-[1.12] w-[88px] shrink-0 self-center min-[375px]:w-[108px] sm:w-[138px]">
    <svg viewBox="0 0 150 134" className="size-full" fill="none"><path d="M25 112a64 64 0 1 1 100 0" stroke="#d4ffec" strokeOpacity=".18" strokeDasharray="1 4"/>{Array.from({ length: 29 }, (_, i) => <path key={i} d={i % 7 === 0 ? 'M75 22v15' : 'M75 22v11'} transform={`rotate(${i * 9 - 126} 75 76)`} stroke={percent !== undefined && i / 28 < percent / 100 ? '#a9f1cd' : '#518975'} strokeWidth={i % 7 === 0 ? 3 : 2} strokeLinecap="round"/>)}</svg>
    <div className="absolute inset-x-0 top-[44%] text-center"><span className="block text-xl leading-none font-[750] tracking-tight text-white sm:text-[29px]">{percent === undefined ? '—' : `${percent}%`}</span><span className="text-sm text-[#cef2e2]">{percent === undefined ? 'Pending' : 'Remaining'}</span></div>
  </div>
}
export function ElectricityCard({ remaining, purchased }: { remaining: number | undefined; purchased: number }) {
  return <section className="relative isolate grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-2xl border border-[#135e49] bg-[#094b3a] px-4 py-4 text-white shadow-[0_8px_20px_#0a48331a] sm:gap-3 sm:px-6">
    <Waves/>
    <div className="relative min-w-0"><div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#e3f6ed]"><h3 className="font-semibold">Household electricity remaining</h3><span className="rounded-full bg-[#c5f4dc] px-2 py-0.5 text-xs font-bold text-[#124a35]">{remaining === undefined ? 'Pending reading' : 'Estimated'}</span></div>
    <p className="mt-2 text-[37px] leading-none font-[750] tracking-[-.065em] tabular-nums sm:text-[52px]">{remaining === undefined ? '—' : unit(remaining)}{remaining !== undefined && <span className="ml-1.5 text-base font-semibold tracking-normal text-[#c9ecdd]">kWh</span>}</p>
    <p className="mt-2 text-[#cef2e2]">{remaining === undefined ? 'Awaiting household readings' : `Of ${unit(purchased)} kWh purchased this cycle`}</p></div>
    <MeterDial remaining={remaining} purchased={purchased}/>
  </section>
}
export function Metric({ title, value, suffix, footer, icon, feature = false, warning = false }: { title: string; value: string; suffix?: string; footer: string; icon: string; feature?: boolean; warning?: boolean }) {
  return <div className={`${panel} relative min-w-0 overflow-hidden p-4 sm:p-[18px] ${feature ? 'border-[#095740]! bg-[#095740]! text-white' : ''}`}>
    {feature && <Waves/>}
    <div className="relative"><div className="flex items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-[9px] ${feature ? 'bg-white/13 text-[#bff2d9]' : warning ? 'bg-sand text-amber' : 'bg-mint text-green'}`}><Icon name={icon} size={18}/></span><h3 className={`font-semibold leading-tight ${feature ? 'text-[#e0f6eb]' : 'text-muted'}`}>{title}</h3></div>
    <div className="mt-3.5 text-[27px] leading-tight font-[750] tracking-[-.055em] tabular-nums sm:text-[34px]">{value}{suffix && value !== '—' && <span className={`ml-1.5 text-sm font-semibold tracking-normal ${feature ? 'text-[#c4efdc]' : 'text-muted'}`}>{suffix}</span>}</div>
    <p className={`mt-1.5 text-sm ${feature ? 'text-[#d2eee1]' : warning ? 'text-amber' : 'text-muted'}`}>{footer}</p></div>
  </div>
}
export function Plot({ h }: { h: House }) {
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
export function MyElectricity({ h, go }: { h: House; go: () => void }) {
  const s = snapshot(h)
  const m = s.me
  const rows = [['Allocated to me', m?.allocation ? `${unit(m.allocation)} kWh` : '—'], ['My consumption', m?.consumed === undefined ? '—' : `${unit(m.consumed)} kWh`], ['Unused allocation', m?.consumed === undefined ? '—' : `${unit(Math.max(0, m.allocation - m.consumed))} kWh`], ['My contributions', money(s.paid('Leumas'), h.currency)]]
  return <section className={`${panel} min-w-0 p-4 sm:p-5`}><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-mint text-green"><Icon name="recharge"/></span><div><h2 className="text-[18px] font-bold tracking-tight">My Electricity</h2><p className="text-muted">Your personal snapshot</p></div></div>
    {m?.consumed !== undefined && m.allocation > 0 && <div className="mt-5 h-2 overflow-hidden rounded-full bg-mint" role="progressbar" aria-label="Share of personal allocation used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(m.consumed / m.allocation * 100))} aria-valuetext={`${Math.min(100, Math.round(m.consumed / m.allocation * 100))}% of personal allocation used`}><div className="h-full rounded-full bg-[#13956a]" style={{ width: `${Math.min(100, m.consumed / m.allocation * 100)}%` }}/></div>}
    <dl className="mt-3 divide-y divide-line">{rows.map(([label, value]) => <div className="flex items-center justify-between gap-2 py-2.5" key={label}><dt className="text-muted">{label}</dt><dd className="text-right font-semibold tabular-nums">{value}</dd></div>)}</dl>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-sand px-3 py-2.5 text-amber"><span className="font-semibold">{s.owed === undefined ? 'Awaiting reconciliation' : s.owed > 0 ? 'Estimated outstanding' : 'No estimated balance due'}</span>{s.owed !== undefined && <span className="text-lg font-bold tracking-tight tabular-nums">{money(s.owed, h.currency)}</span>}</div>
    <button onClick={go} className={`${quiet} mt-1 w-full`}>View my payments <Icon name="arrow" size={16}/></button>
  </section>
}
