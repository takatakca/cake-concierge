import { createFileRoute, Link } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "Comment ça marche — INNTIME" },
      { name: "description", content: "Comment fonctionne la livraison de gâteaux le jour même sur INNTIME, de la commande au livreur." },
      { property: "og:title", content: "Comment ça marche — INNTIME" },
      { property: "og:description", content: "Commander, personnaliser et recevoir votre gâteau le jour même via Uber Direct." },
    ],
  }),
  component: () => { const t = useText(); return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Comment INNTIME fonctionne")}</h1>
      <p className="mt-3 text-muted-foreground">
        {t("Nous vous connectons aux meilleures pâtisseries locales et envoyons un livreur Uber dès que votre gâteau est prêt.")}
      </p>

      <ol className="mt-10 space-y-6">
        {[
          ["01", "Vous commandez un gâteau", "Choisissez parmi les pâtisseries locales, personnalisez format, saveur, garniture, message, et payez en ligne."],
          ["02", "La pâtisserie accepte", "Votre pâtisserie confirme la commande et commence la préparation. Vous voyez les statuts en direct."],
          ["03", "Devis de livraison", "Avant de payer, nous obtenons un devis Uber Direct en temps réel — vous voyez le coût exact et l'ETA."],
          ["04", "Dispatch Uber Direct", "Quand le gâteau est prêt, INNTIME réserve un livreur Uber, avec instructions de manipulation fragile."],
          ["05", "Suivi en direct", "Suivez votre livreur en temps réel. Mises à jour par texto et courriel, preuve de livraison à l'arrivée."],
        ].map(([n, title, d]) => (
          <li key={n} className="flex gap-5 rounded-2xl border border-border bg-card p-5 shadow-card">
            <span className="font-display text-3xl text-primary">{n}</span>
            <div>
              <p className="font-semibold">{t(title)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t(d)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex justify-center">
        <Link to="/cakes" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">{t("Commander en ligne")}</Link>
      </div>
    </div>
  ); },
});
