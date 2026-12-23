import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — INNTIME" },
      { name: "description", content: "Contactez l'équipe INNTIME : support client, partenariats, presse." },
      { property: "og:title", content: "Contact — INNTIME" },
      { property: "og:description", content: "Joignez l'équipe INNTIME." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl">Contact</h1>
      <p className="mt-3 text-muted-foreground">Nous répondons généralement en quelques heures pendant les jours ouvrables.</p>
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-card"
      >
        <p role="status" className="text-sm text-muted-foreground">Le canal de réception n’est pas configuré. Aucun message n’est envoyé depuis cette page.</p>
        <input disabled required placeholder="Votre nom" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input disabled required type="email" placeholder="Courriel" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <textarea disabled required rows={5} placeholder="Comment pouvons-nous vous aider ?" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <button type="button" disabled className="cursor-not-allowed rounded-full bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground">Envoi indisponible</button>
      </form>
    </div>
  ),
});
