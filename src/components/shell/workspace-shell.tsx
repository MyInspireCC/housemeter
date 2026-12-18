"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brand, Icon } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/primitives";
import { ctl, iconBtn, panel } from "@/components/ui/styles";
import { HouseholdNotFound } from "@/components/shell/household-not-found";
import { useWorkspace } from "@/lib/demo/workspace";
import { housePath, mobileLinks, moreLinks, workspaceLinks, workspaceSlug } from "@/lib/routes";
import type { House } from "@/lib/demo/data";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { house, houseId, houses, admin, dark, toggleDark, seen, markSeen, setModal } = useWorkspace();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState<"house" | "profile" | null>(null);
  const [trackedPath, setTrackedPath] = useState(pathname);
  const menuRef = useRef<HTMLElement>(null);
  const slug = workspaceSlug(pathname);

  if (trackedPath !== pathname) {
    setTrackedPath(pathname);
    setMenu(null);
  }

  useEffect(() => {
    if (!menu) return;
    const root = menuRef.current;
    const pointer = (event: PointerEvent) => {
      if (!root?.contains(event.target as Node)) setMenu(null);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      root?.querySelector<HTMLElement>('button[aria-expanded="true"]')?.focus();
      setMenu(null);
    };
    window.addEventListener("pointerdown", pointer);
    window.addEventListener("keydown", key);
    root?.querySelector<HTMLElement>('[role="menu"] button, [role="menu"] a')?.focus();
    return () => {
      window.removeEventListener("pointerdown", pointer);
      window.removeEventListener("keydown", key);
    };
  }, [menu]);

  if (!house || !houseId) return <HouseholdNotFound id={houseId || "unknown"} />;

  const current = workspaceLinks.find((item) => item.slug === slug);
  const moreActive = moreLinks.some((item) => item.slug === slug);

  const openHouse = (id: string) => {
    setMenu(null);
    router.push(housePath(id, slug));
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-panel transition-[width] duration-200 md:flex ${collapsed ? "w-[76px]" : "w-[228px] xl:w-[248px]"}`}>
        <div className={`flex h-[72px] shrink-0 items-center ${collapsed ? "justify-center" : "px-6"}`}>
          <Link className="inline-flex min-h-11 items-center rounded-lg" aria-label="HouseMeter website" href="/">
            <Brand compact={collapsed} />
          </Link>
        </div>
        <nav aria-label="Workspace pages" className="flex-1 overflow-y-auto px-3 pt-5 xl:px-4">
          {!collapsed && <p className="mb-2 px-3 text-xs font-bold tracking-[.11em] text-muted uppercase">Workspace</p>}
          <div className="grid gap-1">
            {workspaceLinks.filter((item) => item.section === "workspace").map((item) => (
              <NavLink key={item.slug} houseId={house.id} item={item} collapsed={collapsed} active={slug === item.slug} />
            ))}
          </div>
          <div className="my-5 border-t border-line" />
          {!collapsed && <p className="mb-2 px-3 text-xs font-bold tracking-[.11em] text-muted uppercase">Manage</p>}
          <div className="grid gap-1">
            {workspaceLinks.filter((item) => item.section === "manage").map((item) => (
              <NavLink key={item.slug} houseId={house.id} item={item} collapsed={collapsed} active={slug === item.slug} />
            ))}
          </div>
        </nav>
        <div className="shrink-0 border-t border-line p-3">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-2 px-2 py-1 text-muted">
              <span className="size-2 rounded-full bg-[#16976a]" />
              <span>Demo environment</span>
            </div>
          )}
          <button className={`${ctl} w-full ${collapsed ? "px-0!" : "justify-start!"} text-muted hover:bg-soft`} onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed}>
            <Icon name="collapse" />
            {!collapsed && "Collapse sidebar"}
          </button>
        </div>
      </aside>
      <div className={`min-w-0 transition-[padding] duration-200 ${collapsed ? "md:pl-[76px]" : "md:pl-[228px] xl:pl-[248px]"}`}>
        <header ref={menuRef} className="sticky top-0 z-20 flex h-[66px] items-center justify-between gap-1.5 border-b border-line bg-panel px-3 sm:gap-3 sm:px-6 md:h-[72px] xl:px-8">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <Link className="grid min-h-11 shrink-0 place-items-center rounded-lg md:hidden" aria-label="HouseMeter website" href="/">
              <Brand compact />
            </Link>
            <div className="relative min-w-0">
              <button aria-expanded={menu === "house"} aria-controls="household-menu" aria-haspopup="menu" aria-label={`Switch household, current household ${house.name}`} onClick={() => setMenu(menu === "house" ? null : "house")} className="flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-line bg-panel px-2 py-1 text-left hover:bg-soft sm:px-2.5">
                <span className="hidden size-8 shrink-0 place-items-center rounded-md bg-mint text-green sm:grid">
                  <Icon name="house" size={16} />
                </span>
                <span className="min-w-0 truncate font-semibold">{house.name}</span>
                <Icon name="chevrons" className="text-muted" size={16} />
              </button>
              {menu === "house" && (
                <div id="household-menu" role="menu" aria-label="Your households" className={`${panel} absolute top-full left-0 mt-2 w-[min(260px,calc(100vw-65px))] p-2 shadow-lg`}>
                  <p className="px-2 py-1 font-semibold text-muted">Your households</p>
                  {houses.map((item) => (
                    <HouseButton key={item.id} item={item} current={item.id === house.id} onPick={() => openHouse(item.id)} />
                  ))}
                  <div className="mt-2 grid border-t border-line pt-1">
                    <button role="menuitem" className={`${ctl} justify-start! text-left hover:bg-soft`} onClick={() => { setMenu(null); setModal({ type: "create" }); }}>
                      <Icon name="plus" size={16} />Create new household
                    </button>
                    <button role="menuitem" className={`${ctl} justify-start! text-left hover:bg-soft`} onClick={() => { setMenu(null); setModal({ type: "join" }); }}>
                      <Icon name="link" size={16} />Join household
                    </button>
                    <button role="menuitem" className={`${ctl} justify-start! text-left hover:bg-soft`} onClick={() => { setMenu(null); setModal({ type: "houses" }); }}>
                      <Icon name="settings" size={16} />Manage households
                    </button>
                  </div>
                </div>
              )}
            </div>
            <span className="hidden items-center gap-2 text-muted xl:flex">
              <Icon name="right" size={14} />
              {current?.label}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button className={`${iconBtn} max-sm:hidden!`} onClick={toggleDark} aria-pressed={dark} aria-label="Toggle dark mode">
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <button className={iconBtn} aria-haspopup="dialog" aria-label="Notifications" onClick={() => { markSeen(house.id); setModal({ type: "notifications" }); }}>
              <Icon name="bell" />
              {!seen.includes(house.id) && house.notifications !== false && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-panel bg-[#15976b]" />}
            </button>
            <span className="mx-1 hidden h-7 w-px bg-line sm:block" />
            <div className="relative">
              <button aria-label="Leumas profile menu" aria-expanded={menu === "profile"} aria-controls="profile-menu" aria-haspopup="menu" className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg hover:bg-soft sm:px-2" onClick={() => setMenu(menu === "profile" ? null : "profile")}>
                <Avatar name="Leumas" />
                <span className="hidden text-left lg:block">
                  <strong className="block text-sm leading-tight">Leumas</strong>
                  <span className="text-sm text-muted">{admin ? "Administrator" : "Member"}</span>
                </span>
                <Icon name="down" className="hidden text-muted lg:block" size={14} />
              </button>
              {menu === "profile" && (
                <div id="profile-menu" role="menu" aria-label="Profile" className={`${panel} absolute top-full right-0 mt-2 grid w-52 p-2 shadow-lg`}>
                  <Link role="menuitem" href={housePath(house.id, "settings")} className={`${ctl} justify-start! hover:bg-soft`} onClick={() => setMenu(null)}>Account settings</Link>
                  <button role="menuitemcheckbox" className={`${ctl} justify-start! hover:bg-soft`} aria-checked={dark} onClick={toggleDark}>{dark ? "Light mode" : "Dark mode"}</button>
                  <Link role="menuitem" href="/" className={`${ctl} justify-start! hover:bg-soft`} onClick={() => setMenu(null)}>HouseMeter website</Link>
                  <Link role="menuitem" href="/login" className={`${ctl} justify-start! hover:bg-soft`} onClick={() => setMenu(null)}>Sign-in preview</Link>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="content" tabIndex={-1} key={house.id} className="mx-auto max-w-[1510px] scroll-mt-20 px-4 pt-6 pb-[calc(env(safe-area-inset-bottom)+7.5rem)] outline-none sm:px-6 md:pb-8 xl:px-8 xl:pt-7">
          {children}
        </main>
      </div>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-panel px-1 pt-1 pb-[max(env(safe-area-inset-bottom),.25rem)] md:hidden">
        {mobileLinks.map((item) => (
          <Link key={item.slug} href={housePath(house.id, item.slug)} aria-current={slug === item.slug ? "page" : undefined} className={`grid min-h-14 place-content-center justify-items-center gap-0.5 rounded-lg text-sm font-medium ${slug === item.slug ? "bg-mint text-green" : "text-muted hover:bg-soft"}`}>
            <Icon name={item.icon} size={18} />
            {item.short}
          </Link>
        ))}
        <button aria-current={moreActive ? "page" : undefined} aria-haspopup="dialog" onClick={() => setModal({ type: "more" })} className={`grid min-h-14 place-content-center justify-items-center gap-0.5 rounded-lg text-sm font-medium ${moreActive ? "bg-mint text-green" : "text-muted hover:bg-soft"}`}>
          <Icon name="more" size={18} />
          More
        </button>
      </nav>
    </div>
  );
}

function NavLink({ houseId, item, collapsed, active }: { houseId: string; item: (typeof workspaceLinks)[number]; collapsed: boolean; active: boolean }) {
  return (
    <Link href={housePath(houseId, item.slug)} title={collapsed ? item.label : undefined} aria-label={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium transition-colors ${active ? "bg-mint font-semibold text-green" : "text-muted hover:bg-soft hover:text-ink"} ${collapsed ? "justify-center" : ""}`}>
      <Icon name={item.icon} />
      {!collapsed && item.label}
    </Link>
  );
}

function HouseButton({ item, current, onPick }: { item: House; current: boolean; onPick: () => void }) {
  return (
    <button role="menuitem" onClick={onPick} aria-current={current ? "true" : undefined} className="flex min-h-12 w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-soft">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-green"><Icon name="house" size={17} /></span>
      <span className="min-w-0 flex-1 break-words">
        <strong className="block">{item.name}</strong>
        <span className="text-muted">{item.location}</span>
      </span>
      {current && <Icon name="check" size={17} className="text-green" />}
    </button>
  );
}
