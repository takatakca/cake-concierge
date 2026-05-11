import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

export const Route = createFileRoute("/for-bakeries")({
  head: () => ({
    meta: [
      { title: "Sell your cakes on Crumb — for bakeries" },
      { name: "description", content: "Join Crumb and reach more customers. We handle ordering, payments, and Uber Direct delivery." },
      { property: "og:title", content: "Sell on Crumb — for bakeries" },
      { property: "og:description", content: "Reach more customers. Bake more cakes." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-sm text-primary">For bakeries</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">More customers. Less logistics.</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        List your cakes on Crumb. We send you orders, take care of payments, and dispatch an Uber courier when the cake is ready. You bake; we handle the rest.
      </p>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {[
          "Manage orders from one simple inbox",
          "Set your prep time, hours, and same-day cutoff",
          "Automatic Uber Direct dispatch on 'ready for pickup'",
          "Weekly payouts with transparent commission",
          "Featured placement for top bakeries",
          "Customer reviews that build your brand",
        ].map((item) => (
          <li key={item} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-sm">{item}</span>
          </li>
        ))}
      </ul>

      <form className="mt-12 grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); alert("Thanks! We'll be in touch."); }}>
        <h2 className="font-display text-2xl md:col-span-2">Apply to join</h2>
        <input required placeholder="Bakery name" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input required placeholder="City" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input required type="email" placeholder="Contact email" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary md:col-span-2" />
        <textarea rows={3} placeholder="Tell us about your bakery" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary md:col-span-2" />
        <button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground md:col-span-2">Submit application</button>
      </form>
    </div>
  ),
});
