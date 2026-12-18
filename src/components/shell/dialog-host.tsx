"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Dialog, Empty, Field } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { ctl, field, iconBtn, outline, panel, primary, quiet } from "@/components/ui/styles";
import { EntryForm, HouseForm, InviteForm, JoinForm } from "@/components/electricity/forms";
import { dateText, money, today, unit, type House, type Member } from "@/lib/demo/data";
import { actions, entryName, kindIcon } from "@/lib/demo/labels";
import { useDemo } from "@/lib/demo/store";
import { housePath, moreLinks, workspaceSlug } from "@/lib/routes";

export function DialogHost() {
  const demo = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ houseId?: string }>();
  const houseId = typeof params.houseId === "string" ? params.houseId : undefined;
  const house = demo.houses.find((item) => item.id === houseId);
  const [seenPath, setSeenPath] = useState(pathname);
  const { modal, setModal, notify, updateHouse, addHouse, houses, dark, toggleDark, toast, dismissToast } = demo;

  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (modal) setModal(null);
  }

  const close = () => setModal(null);
  const admin = !!house?.members.some(
    (member) => member.name === "Leumas" && member.role === "Administrator" && member.status === "Active",
  );
  const entry = modal?.type === "details" && house ? house.entries.find((item) => item.id === modal.id) : undefined;
  const activeMember = modal?.type === "member" && house ? house.members.find((member) => member.name === modal.name) : undefined;

  const update = (fn: (item: House) => House) => {
    if (house) updateHouse(house.id, fn);
  };

  const add = (next: House) => {
    addHouse(next);
    setModal(null);
    router.push(housePath(next.id, "overview"));
    notify(`${next.name} is open for this demo session.`);
  };

  const slug = workspaceSlug(pathname);

  return (
    <>
      {modal?.type === "entry" && house && (
        <Dialog title={actions[modal.kind]} subtitle={house.name} icon={kindIcon[modal.kind]} close={close}>
          <EntryForm
            h={house}
            kind={modal.kind}
            save={(item) => {
              update((current) => ({ ...current, entries: [item, ...current.entries] }));
              close();
              notify(item.status === "Estimated" ? "Estimate recorded in this demo." : "Entry recorded in this demo. Pending verification.");
            }}
          />
        </Dialog>
      )}
      {entry && house && (
        <Dialog title={entryName[entry.kind]} subtitle={house.name} close={close}>
          <Badge>{entry.status}</Badge>
          <dl className="my-3 divide-y divide-line">
            {([
              ["Date", dateText(entry.date, true)],
              ["Member", entry.member],
              ["Meter", entry.meter],
              ["Amount", entry.amount === undefined ? "" : money(entry.amount, house.currency, true)],
              ["Units", entry.units === undefined ? "" : `${unit(entry.units)} kWh`],
              ["Effective unit price", entry.amount !== undefined && entry.units ? `${money(entry.amount / entry.units, house.currency, true)} / kWh` : ""],
              ["Previous reading", entry.previous === undefined ? "" : `${unit(entry.previous)} kWh`],
              ["Current reading", entry.current === undefined ? "" : `${unit(entry.current)} kWh`],
              ["Reading source", entry.source],
              ["Method", entry.method],
              ["Reference", entry.reference],
              ["Notes", entry.notes],
            ] as [string, string | undefined][]).filter(([, value]) => value).map(([label, value]) => (
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-2 py-2.5" key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <details className="mb-3 rounded-lg bg-soft px-3">
            <summary className="flex min-h-11 items-center gap-2 font-semibold"><Icon name="history" size={16} />Correction history</summary>
            <p className="pb-3 text-muted">No corrections have been recorded for this entry.</p>
          </details>
          {admin && entry.status === "Pending Verification" && (
            <>
              <p className="mb-3 text-muted">
                {entry.kind === "Recharge"
                  ? "Confirming adds the receipt units to household inventory, not to the purchaser's personal allocation."
                  : entry.kind === "Payment"
                    ? "Verifying adds this payment to confirmed contributions. It does not add electricity units."
                    : "Verifying marks this measurement as reviewed. Sample usage and allocations are still estimates."}
              </p>
              <button className={`${primary} w-full`} onClick={() => {
                update((item) => ({
                  ...item,
                  entries: item.entries.map((record) => record.id === entry.id ? { ...record, status: record.kind === "Recharge" ? "Confirmed" : "Verified" } : record),
                }));
                close();
                notify("Record confirmed in this demo session.");
              }}>{entry.kind === "Recharge" ? "Confirm recharge" : "Verify record"}</button>
            </>
          )}
        </Dialog>
      )}
      {modal?.type === "create" && <Dialog title="Create a household" subtitle="Set up a separate workspace for people sharing electricity." icon="house" close={close}><HouseForm save={add} /></Dialog>}
      {modal?.type === "join" && <Dialog title="Join a household" subtitle="Preview the household before accepting your invitation." icon="link" close={close}><JoinForm join={add} /></Dialog>}
      {modal?.type === "houses" && (
        <Dialog title="Manage households" subtitle="Choose a workspace. Its data stays separate from your other households." close={close}>
          <div className="grid gap-1">
            {houses.map((item) => (
              <button key={item.id} onClick={() => { close(); router.push(housePath(item.id, slug)); }} aria-current={item.id === house?.id ? "true" : undefined} className="flex min-h-12 w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-soft">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name="house" size={17} /></span>
                <span className="min-w-0 flex-1 break-words"><strong className="block">{item.name}</strong><span className="text-muted">{item.location}</span></span>
                {item.id === house?.id && <Icon name="check" size={17} className="text-green" />}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={primary} onClick={() => setModal({ type: "create" })}>Create household</button>
            <button className={outline} onClick={() => setModal({ type: "join" })}>Join household</button>
          </div>
        </Dialog>
      )}
      {modal?.type === "notifications" && house && (
        <Dialog title="Notifications" subtitle={house.name} close={close}>
          {house.notifications === false ? <Empty title="Reminders are off" text="You can enable them in Settings." /> : (
            <div className="flex items-start gap-3 rounded-xl bg-soft p-4">
              <Icon name="reading" className="text-green" />
              <div>
                <strong>Check this cycle’s readings</strong>
                <p className="mt-1 text-muted">Review any pending readings before settling shared balances.</p>
                <button className={quiet} onClick={() => { close(); router.push(housePath(house.id, "readings")); }}>Open meter readings <Icon name="arrow" size={16} /></button>
              </div>
            </div>
          )}
        </Dialog>
      )}
      {modal?.type === "more" && house && (
        <Dialog title="More" subtitle={house.name} close={close}>
          <div className="grid gap-1">
            {moreLinks.map((item) => (
              <Link key={item.slug} href={housePath(house.id, item.slug)} className={`${ctl} justify-start! hover:bg-soft`} onClick={close}>
                <Icon name={item.icon} />{item.label}
              </Link>
            ))}
            <button className={`${ctl} justify-start! hover:bg-soft`} onClick={toggleDark} aria-pressed={dark}>
              <Icon name={dark ? "sun" : "moon"} />{dark ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </Dialog>
      )}
      {modal?.type === "invite" && house && admin && (
        <Dialog title="Invite a member" subtitle="Add a pending invitation to this demo workspace. No email will be sent." icon="members" close={close}>
          <InviteForm h={house} save={(member) => { update((item) => ({ ...item, members: [...item.members, member] })); close(); notify("Demo invitation created. No email was sent."); }} />
        </Dialog>
      )}
      {activeMember && house && admin && (
        <Dialog title={`Manage ${activeMember.name}`} subtitle={house.name} close={close}>
          <form className="grid gap-3" onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const meter = String(form.get("meter") ?? "").trim();
            const role = activeMember.name === "Leumas" ? activeMember.role : form.get("role") as Member["role"];
            const status = activeMember.name === "Leumas" ? activeMember.status : String(form.get("status"));
            update((item) => ({ ...item, members: item.members.map((member) => member.name === activeMember.name ? { ...member, meter, role, status } : member) }));
            close();
            notify("Membership updated for this session.");
          }}>
            <Field label="Role"><select className={field} name="role" defaultValue={activeMember.role} disabled={activeMember.name === "Leumas"}><option>Administrator</option><option>Member</option></select></Field>
            <Field label="Individual meter name"><input className={field} name="meter" defaultValue={activeMember.meter} placeholder="Leave blank if there is no meter" /></Field>
            <Field label="Membership status"><select className={field} name="status" defaultValue={activeMember.status} disabled={activeMember.name === "Leumas"}><option>Active</option><option>Invited</option><option>Inactive</option></select></Field>
            <button className={primary}>Confirm membership changes</button>
          </form>
        </Dialog>
      )}
      {modal?.type === "confirm" && house && (
        <Dialog title="Record this reconciliation review?" subtitle="The review will appear in history. Estimated balances will remain unfinalized." close={close}>
          <div className="flex flex-wrap gap-2">
            <button className={outline} onClick={close}>Cancel</button>
            <button className={primary} onClick={() => {
              update((item) => ({
                ...item,
                reconciled: true,
                entries: [{ id: crypto.randomUUID(), kind: "Reconciliation", date: today, member: "Leumas", status: "Review recorded", notes: "Reviewed in the demo; no balances were finalized." }, ...item.entries],
              }));
              close();
              notify("Review recorded. Balances remain unfinalized.");
            }}>Confirm review</button>
          </div>
        </Dialog>
      )}
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+5.75rem)] left-3 z-40 flex justify-end md:right-6 md:bottom-6">
        {toast && (
          <div className={`${panel} pointer-events-auto flex max-w-md items-center gap-2 px-3 py-2 shadow-lg`}>
            <Icon name="info" className="text-green" />
            <span>{toast}</span>
            <button className={iconBtn} aria-label="Dismiss message" onClick={dismissToast}><Icon name="close" size={16} /></button>
          </div>
        )}
      </div>
    </>
  );
}
