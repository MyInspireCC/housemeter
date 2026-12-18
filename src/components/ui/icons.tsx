'use client'

import type { ReactNode } from 'react'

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
export function Icon({ name, size = 19, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] ?? paths.info}</svg>
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return <span className="inline-flex items-center gap-2.5 text-[21px] font-[800] tracking-[-.055em]"><span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#075c43] text-white"><svg aria-hidden="true" viewBox="0 0 36 36" width="29" height="29" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 16 10-8 10 8v11H8z"/><path d="M12 21h3l2-4 3 7 2-3h2" stroke="#a4efc9"/></svg></span>{!compact && <span>House<span className="text-green">Meter</span></span>}</span>
}
