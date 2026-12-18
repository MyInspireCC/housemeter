import Link from 'next/link'
import { outline, primary, panel } from '@/components/ui/styles'

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="grid min-h-dvh place-items-center bg-canvas px-6 py-16">
      <div className={`${panel} w-full max-w-md p-6 text-center`}>
        <h1 className="text-2xl font-[750] tracking-tight">Page not found</h1>
        <p className="mt-2 text-muted">That address is not part of HouseMeter.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/" className={primary}>HouseMeter website</Link>
          <Link href="/login" className={outline}>Sign-in preview</Link>
        </div>
      </div>
    </main>
  )
}
