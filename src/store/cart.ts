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
  productId: string;
  cakeSlug: string;
  name: string;
  bakeryId: string;
  bakerySlug: string;
  variantId: string;
  size: string;
  price: number; // trusted variant/unit price snapshot (cake only)
  unitPriceSnapshot: number;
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
    {
      name: "cake-cart",
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export function lineSubtotal(l: CartLine): number {
  return (l.price + modifierSubtotal(l.modifiers)) * l.qty;
}

export function modifierSubtotal(modifiers: CartModifier[] = []): number {
  return modifiers.reduce((sum, m) => sum + m.price * m.qty, 0);
}

export const cartSubtotal = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + lineSubtotal(l), 0);

export const cartTotal = cartSubtotal;

export function cartPricingSummary(lines: CartLine[]) {
  const subtotal = cartSubtotal(lines);
  const deliveryEstimate = lines.length ? 8.5 : 0;
  const serviceFee = lines.length ? 1.5 : 0;
  const taxes = Number(((subtotal + deliveryEstimate) * 0.14975).toFixed(2));
  const total = Number((subtotal + taxes + deliveryEstimate + serviceFee).toFixed(2));
  return { subtotal, taxes, deliveryEstimate, serviceFee, total };
}
