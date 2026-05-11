import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — Crumb" },
      { name: "description", content: "How same-day cake delivery works on Crumb, from order to courier." },
      { property: "og:title", content: "How it works — Crumb" },
      { property: "og:description", content: "Order, customise, and receive your cake same day via Uber Direct." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">How Crumb works</h1>
      <p className="mt-3 text-muted-foreground">
        We connect you with local bakeries and dispatch an Uber courier the moment your cake is ready.
      </p>

      <ol className="mt-10 space-y-6">
        {[
          ["01", "You order a cake", "Browse cakes from local bakeries, customise size, flavour, filling and message, and pay securely online."],
          ["02", "The bakery accepts", "Your bakery confirms the order and starts preparing. You'll see live status updates."],
          ["03", "We get a delivery quote", "Before you pay we get a real-time quote from Uber Direct so you see the exact delivery fee and ETA."],
          ["04", "Uber Direct dispatch", "When the cake is ready, Crumb books an Uber courier. They pick up at the bakery with fragile-safe handling instructions."],
          ["05", "Live tracking", "Follow your courier in real time. We'll text and email you status updates including proof of delivery."],
        ].map(([n, t, d]) => (
          <li key={n} className="flex gap-5 rounded-2xl border border-border bg-card p-5 shadow-card">
            <span className="font-display text-3xl text-primary">{n}</span>
            <div>
              <p className="font-semibold">{t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex justify-center">
        <Link to="/cakes" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Browse cakes</Link>
      </div>
    </div>
  ),
});
