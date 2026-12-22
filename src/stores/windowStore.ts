import { create } from "zustand";
import { App } from "@/data/profile";
import type { HoverMode } from "@/components/desktop/HoverLens";
export type Box = { x: number; y: number; w: number; h: number };
export type Win = Box & {
  id: App;
  small: boolean;
  mode: "normal" | "max" | "left" | "right";
  page?: number;
};
export function bounds() {
  return { w: innerWidth, h: Math.max(0, innerHeight - 146) };
}
export function fit(b: Box): Box {
  const v = bounds(),
    w = Math.min(v.w, Math.max(390, b.w)),
    h = Math.min(v.h, Math.max(290, b.h));
  return {
    w,
    h,
    x: Math.max(0, Math.min(v.w - w, b.x)),
    y: Math.max(0, Math.min(v.h - h, b.y)),
  };
}
export const defaults = {
  light: false,
  wall: 0,
  accent: "#7860de",
  still: false,
  dockMagnify: true,
  dockMotionOverride: false,
  hoverMode: "text" as HoverMode,
  hoverTyping: false,
};
type Pref = typeof defaults;
type State = {
  wins: Win[];
  prefs: Pref;
  search: boolean;
  setSearch: (v: boolean) => void;
  set: (p: Partial<Pref>) => void;
  open: (id: App, page?: number) => void;
  patch: (id: App, p: Partial<Win>) => void;
  close: (id: App) => void;
  focus: (id: App) => void;
};
export const useOS = create<State>((set, get) => ({
  wins: [],
  prefs: defaults,
  search: false,
  setSearch: (search) => set({ search }),
  set: (p) => {
    const prefs = { ...get().prefs, ...p };
    set({ prefs });
    try {
      localStorage.setItem("vj-ios-prefs", JSON.stringify(prefs));
    } catch {}
  },
  open: (id, page) => {
    const { wins } = get(),
      old = wins.find((w) => w.id === id),
      v = bounds(),
      n = (wins.length % 4) * 18;
    const w = id === "Settings" ? 500 : id === "Ask Vijay AI" ? 600 : 850,
      h = 610;
    const item: Win = old
      ? { ...old, small: false, ...(page === undefined ? {} : { page }) }
      : {
          ...fit({ w, h, x: (v.w - w) / 2 + n, y: (v.h - h) / 2 + n }),
          small: false,
          mode: "normal",
          id,
          page,
        };
    set({ wins: [...wins.filter((w) => w.id !== id), item], search: false });
  },
  patch: (id, p) =>
    set((s) => ({
      wins: s.wins.map((w) => (w.id === id ? { ...w, ...p } : w)),
    })),
  close: (id) => set((s) => ({ wins: s.wins.filter((w) => w.id !== id) })),
  focus: (id) => {
    if (get().wins.at(-1)?.id !== id) get().open(id);
  },
}));
export const launch = (id: App, page?: number) =>
  useOS.getState().open(id, page);
