'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon } from '@/components/ui/icons'
import { iconBtn, primary } from '@/components/ui/styles'

const statusTone = (status: string) => ['Verified', 'Confirmed', 'Active', 'Paid', 'Overpaid'].includes(status) ? 'bg-mint text-green' : /pending|awaiting|outstanding|estimated|partial|review/i.test(status) ? 'bg-sand text-amber' : 'bg-soft text-muted'

export function Badge({ children }: { children: string }) {
  return <span className={`inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(children)}`}>{children}</span>
}
export function Avatar({ name, index = 0 }: { name: string; index?: number }) {
  const shades = ['bg-[#e1f3e9] text-[#106443]', 'bg-[#f2eaff] text-[#61429d]', 'bg-[#ffeed9] text-[#8c490a]', 'bg-[#e4f0ff] text-[#265689]']
  return <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${shades[index % shades.length]}`}>{name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()}</span>
}
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="grid min-w-0 content-start gap-1.5 font-semibold"><span>{label}</span>{children}{hint && <span className="font-normal text-muted">{hint}</span>}</label>
}
export function Empty({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="grid justify-items-center gap-3 px-5 py-13 text-center"><span className="grid size-12 place-items-center rounded-xl bg-mint text-green"><Icon name="house" size={23}/></span><h3 className="text-lg font-bold">{title}</h3><p className="max-w-sm text-muted">{text}</p>{action && <button className={primary} onClick={onAction}>{action}</button>}</div>
}
export function Dialog({ title, subtitle, close, children, icon }: { title: string; subtitle?: string; close: () => void; children: ReactNode; icon?: string }) {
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
