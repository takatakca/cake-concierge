import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Crumb" },
      { name: "description", content: "Get in touch with Crumb. Customer support, partnerships, press." },
      { property: "og:title", content: "Contact Crumb" },
      { property: "og:description", content: "Get in touch with the Crumb team." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl">Contact</h1>
      <p className="mt-3 text-muted-foreground">We usually reply within a few hours during business days.</p>
      <form
        onSubmit={(e) => { e.preventDefault(); alert("Thanks for reaching out!"); }}
        className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-card"
      >
        <input required placeholder="Your name" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input required type="email" placeholder="Email" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <textarea required rows={5} placeholder="How can we help?" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Send message</button>
      </form>
    </div>
  ),
});
