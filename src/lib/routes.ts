import type { Screen } from "@/lib/demo/labels";

export const workspaceLinks = [
  { label: "Overview", slug: "overview", icon: "overview", short: "Home", section: "workspace" },
  { label: "Meter Readings", slug: "readings", icon: "reading", short: "Readings", section: "workspace" },
  { label: "Recharges", slug: "recharges", icon: "recharge", short: "Recharges", section: "workspace" },
  { label: "Payments", slug: "payments", icon: "payment", short: "Payments", section: "workspace" },
  { label: "Reconciliation", slug: "reconciliation", icon: "reconciliation", short: "Reconcile", section: "workspace" },
  { label: "History", slug: "history", icon: "history", short: "History", section: "workspace" },
  { label: "Members", slug: "members", icon: "members", short: "Members", section: "manage" },
  { label: "Settings", slug: "settings", icon: "settings", short: "Settings", section: "manage" },
  { label: "Help", slug: "help", icon: "help", short: "Help", section: "manage" },
] as const;

export const mobileLinks = workspaceLinks.filter((item) =>
  ["overview", "readings", "recharges", "payments"].includes(item.slug),
);

export const moreLinks = workspaceLinks.filter(
  (item) => !["overview", "readings", "recharges", "payments"].includes(item.slug),
);

export function workspaceSlug(pathname: string) {
  const last = pathname.split("/").filter(Boolean).at(-1) ?? "";
  return workspaceLinks.some((item) => item.slug === last) ? last : "overview";
}

export function housePath(houseId: string, slug = "overview") {
  return `/h/${houseId}/${slug}`;
}

export const screenPath: Record<Screen, string> = {
  app: "/h/lagos/overview",
  landing: "/",
  signin: "/login",
  signup: "/register",
  forgot: "/forgot-password",
  reset: "/reset-password",
  verify: "/verify",
  invitation: "/invitation",
  onboarding: "/onboarding",
};
