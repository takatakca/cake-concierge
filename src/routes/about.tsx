import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Crumb" },
      { name: "description", content: "Crumb is a same-day cake delivery marketplace connecting people with the best local bakeries." },
      { property: "og:title", content: "About Crumb" },
      { property: "og:description", content: "Connecting people with the best local bakeries — same day." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">About Crumb</h1>
      <p className="mt-4 text-muted-foreground">
        We started Crumb because ordering a cake at the last minute is unreasonably difficult. Big chains all taste the same, and the best independent bakeries don't deliver. So we built a marketplace that connects them with their neighbourhood — and a courier network that gets fragile cakes there safely.
      </p>
      <p className="mt-4 text-muted-foreground">
        Every delivery on Crumb is dispatched through Uber Direct, the courier product Uber built for businesses. That gives our bakeries a fleet they could never afford on their own, and gives you a real ETA and live tracking from order to door.
      </p>
      <p className="mt-4 text-muted-foreground">
        We're a small team, baking-obsessed, and based in New York.
      </p>
    </div>
  ),
});
