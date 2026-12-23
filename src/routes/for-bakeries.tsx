import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

export const Route = createFileRoute("/for-bakeries")({
  head: () => ({
    meta: [
      { title: "Vendez vos gâteaux sur INNTIME — pour pâtisseries" },
      { name: "description", content: "Rejoignez INNTIME et atteignez plus de clients. Nous gérons les commandes, paiements et livraisons Uber Direct." },
      { property: "og:title", content: "Vendre sur INNTIME — pour pâtisseries" },
      { property: "og:description", content: "Plus de clients. Moins de logistique." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-sm text-primary">Pour les pâtisseries</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Plus de clients. Moins de logistique.</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Listez vos gâteaux sur INNTIME. Nous vous envoyons les commandes, gérons les paiements et dispatchons un livreur Uber dès que le gâteau est prêt. Vous cuisinez ; nous nous occupons du reste.
      </p>

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {[
          "Gérez vos commandes depuis une boîte de réception simple",
          "Définissez votre temps de préparation, vos heures et l'heure limite jour-même",
          "Dispatch automatique Uber Direct sur « prêt à la cueillette »",
          "Versements hebdomadaires avec commission transparente",
          "Mise en avant pour les meilleures pâtisseries",
          "Avis clients qui construisent votre réputation",
        ].map((item) => (
          <li key={item} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-sm">{item}</span>
          </li>
        ))}
      </ul>

      <form className="mt-12 grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <p role="status" className="text-sm text-muted-foreground md:col-span-2">Le canal de réception n’est pas configuré. Aucune demande de partenariat n’est envoyée.</p>
        <h2 className="font-display text-2xl md:col-span-2">Demande de partenariat</h2>
        <input disabled required placeholder="Nom de la pâtisserie" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input disabled required placeholder="Ville" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <input disabled required type="email" placeholder="Courriel de contact" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary md:col-span-2" />
        <textarea disabled rows={3} placeholder="Parlez-nous de votre pâtisserie" className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary md:col-span-2" />
        <button type="button" disabled className="cursor-not-allowed rounded-full bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground md:col-span-2">Demande de partenariat indisponible</button>
      </form>
    </div>
  ),
});
