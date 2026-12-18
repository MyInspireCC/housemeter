import Link from "next/link";
import { outline, panel, primary } from "@/components/ui/styles";

export function HouseholdNotFound({ id }: { id: string }) {
  return (
    <main id="content" tabIndex={-1} className="grid min-h-dvh place-items-center bg-canvas px-6 py-16">
      <div className={`${panel} w-full max-w-md p-6`}>
        <h1 className="text-2xl font-[750] tracking-tight">Household not found</h1>
        <p className="mt-2 text-muted">
          No demo household uses the id “{id}”. This page stays empty instead of opening a different household.
        </p>
        <p className="mt-2 text-muted">The built-in demos are Lagos Apartment, Abuja Residence, and Family House.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/h/lagos/overview" className={primary}>
            Open Lagos Apartment
          </Link>
          <Link href="/" className={outline}>
            HouseMeter website
          </Link>
        </div>
      </div>
    </main>
  );
}
