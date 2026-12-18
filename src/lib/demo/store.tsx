"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { demoHouses, type House } from "@/lib/demo/data";
import type { ModalState } from "@/lib/demo/labels";

type DemoState = {
  houses: House[];
  dark: boolean;
  seen: string[];
  modal: ModalState;
  toast: string;
  toggleDark: () => void;
  markSeen: (id: string) => void;
  setModal: (modal: ModalState) => void;
  notify: (message: string) => void;
  dismissToast: () => void;
  updateHouse: (id: string, fn: (house: House) => House) => void;
  addHouse: (house: House) => void;
};

const DemoContext = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [houses, setHouses] = useState(demoHouses);
  const [dark, setDark] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState("");
  const toastRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => () => window.clearTimeout(toastRef.current), []);

  const value = useMemo<DemoState>(() => {
    const notify = (message: string) => {
      setToast(message);
      window.clearTimeout(toastRef.current);
      toastRef.current = window.setTimeout(() => setToast(""), 4700);
    };
    return {
      houses,
      dark,
      seen,
      modal,
      toast,
      toggleDark: () => setDark((current) => !current),
      markSeen: (id: string) => setSeen((items) => (items.includes(id) ? items : [...items, id])),
      setModal,
      notify,
      dismissToast: () => setToast(""),
      updateHouse: (id, fn) => setHouses((all) => all.map((item) => (item.id === id ? fn(item) : item))),
      addHouse: (house) => setHouses((items) => (items.some((item) => item.id === house.id) ? items : [...items, house])),
    };
  }, [houses, dark, seen, modal, toast]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("HouseMeter demo data is unavailable outside the demo provider.");
  return value;
}
