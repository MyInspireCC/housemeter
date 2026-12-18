"use client";

import { useParams, useRouter } from "next/navigation";
import { useDemo } from "@/lib/demo/store";
import { pageSlug, type ActionKind, type Page } from "@/lib/demo/labels";
import type { House } from "@/lib/demo/data";

export function useWorkspace() {
  const params = useParams<{ houseId: string }>();
  const houseId = params.houseId;
  const router = useRouter();
  const demo = useDemo();
  const house = demo.houses.find((item) => item.id === houseId);
  const admin = !!house?.members.some(
    (member) => member.name === "Leumas" && member.role === "Administrator" && member.status === "Active",
  );

  const go = (page: Page) => {
    if (!houseId) return;
    router.push(`/h/${houseId}/${pageSlug[page]}`);
  };

  const update = (fn: (current: House) => House) => {
    if (house) demo.updateHouse(house.id, fn);
  };

  const action = (kind: ActionKind) => {
    if (!house) return;
    if (!admin && house.permissions === "Administrators only") {
      demo.notify("This household only allows administrators to record entries.");
      return;
    }
    demo.setModal({ type: "entry", kind });
  };

  const open = (id: string) => demo.setModal({ type: "details", id });

  return { ...demo, houseId, house, admin, go, update, action, open };
}
