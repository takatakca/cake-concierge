import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartModifier = {
  id: string;
  label: string;
  price: number; // unit price in dollars
  qty: number;
};

export type CartLine = {
  id: string;
  cakeSlug: string;
  name: string;
  bakerySlug: string;
  size: string;
  price: number; // base unit price (cake only)
  qty: number;
  message?: string;
  image: string;
  modifiers?: CartModifier[];
};

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "id">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (o: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (line) =>
        set((s) => ({
          open: true,
          lines: [...s.lines, { ...line, id: crypto.randomUUID() }],
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.id === id ? { ...l, qty: Math.max(1, qty) } : l)),
        })),
      clear: () => set({ lines: [] }),
    }),
    { name: "cake-cart" },
  ),
);

export function lineSubtotal(l: CartLine): number {
  const mods = (l.modifiers ?? []).reduce((s, m) => s + m.price * m.qty, 0);
  return (l.price + mods) * l.qty;
}

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + lineSubtotal(l), 0);
