import { createFileRoute, Link } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/guides/livraison-le-jour-meme")({
  head: () => ({
    meta: [
      { title: "Commander un gâteau le jour même — comment ça marche | INNTIME" },
      { name: "description", content: "Heures limites, temps de préparation, cueillette et suivi du livreur : tout sur la livraison de gâteaux le jour même dans le Grand Montréal." },
      { property: "og:title", content: "Commander un gâteau le jour même" },
      { property: "og:description", content: "Heures limites, préparation, cueillette et suivi de livraison." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://inntime.ca/guides/livraison-le-jour-meme" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://inntime.ca/guides/livraison-le-jour-meme" }],
  }),
  component: Page,
});

function Page() {
  const t = useText();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Commander le jour même")}</h1>
      <p className="mt-3 text-muted-foreground">
        {t("Les produits marqués « Jour même » sont préparés à partir du stock du jour de la pâtisserie.")}
      </p>
      <ol className="mt-8 space-y-4">
        {[
          { t: "1. Vérifiez la disponibilité", d: "Entrez votre adresse ou votre code postal sur l'accueil pour valider votre zone." },
          { t: "2. Temps de préparation", d: "Chaque produit affiche son temps de préparation. La pâtisserie confirme la commande avant le départ." },
          { t: "3. Départ du livreur", d: "Quand la commande est prête, un livreur est demandé et la boîte part avec des instructions de manipulation fragile." },
          { t: "4. Suivi", d: "Vous recevez un lien de suivi pour voir le statut jusqu'à la livraison." },
        ].map((s) => (
          <li key={s.t} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="font-semibold">{t(s.t)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t(s.d)}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-xs text-muted-foreground">
        {t("La cueillette en succursale reste disponible si votre adresse n'est pas encore desservie.")}
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/cakes" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">{t("Commander")}</Link>
        <Link to="/zones" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold">{t("Zones de livraison")}</Link>
      </div>
    </article>
  );
}
