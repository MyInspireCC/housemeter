import type { Kind } from "./data";

export const kindIcon: Record<Kind, string> = {
  Recharge: "recharge",
  Payment: "payment",
  Reading: "reading",
  Reconciliation: "reconciliation",
  Adjustment: "settings",
};

export const entryName: Record<Kind, string> = {
  Recharge: "Electricity recharge",
  Payment: "Contribution payment",
  Reading: "Meter reading",
  Reconciliation: "Cycle reconciliation",
  Adjustment: "Record adjustment",
};

export const actions = {
  Reading: "Submit reading",
  Recharge: "Add recharge",
  Payment: "Record payment",
} as const;

export type ActionKind = keyof typeof actions;

export type Page =
  | "Overview"
  | "Meter Readings"
  | "Recharges"
  | "Payments"
  | "Reconciliation"
  | "History"
  | "Members"
  | "Settings"
  | "Help";

export type Screen =
  | "app"
  | "landing"
  | "signin"
  | "signup"
  | "forgot"
  | "reset"
  | "verify"
  | "invitation"
  | "onboarding";

export type ModalState =
  | null
  | { type: "entry"; kind: ActionKind }
  | { type: "details"; id: string }
  | { type: "create" | "join" | "houses" | "more" | "notifications" | "invite" | "confirm" }
  | { type: "member"; name: string };

export const pageSlug: Record<Page, string> = {
  Overview: "overview",
  "Meter Readings": "readings",
  Recharges: "recharges",
  Payments: "payments",
  Reconciliation: "reconciliation",
  History: "history",
  Members: "members",
  Settings: "settings",
  Help: "help",
};
