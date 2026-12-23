import { createFileRoute, Link } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/guides/gateau-personnalise")({
  head: () => ({
    meta: [
      { title: "Commander un gâteau personnalisé — guide | INNTIME" },
      { name: "description", content: "Comment décrire votre idée de gâteau sur mesure, recevoir une proposition et confirmer votre création avec nos pâtissiers." },
      { property: "og:title", content: "Commander un gâteau personnalisé" },
      { property: "og:description", content: "Décrivez votre idée, recevez une proposition, confirmez votre création." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://inntime.ca/guides/gateau-personnalise" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://inntime.ca/guides/gateau-personnalise" }],
  }),
  component: Page,
});

function Page() {
  const t = useText();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Commander un gâteau personnalisé")}</h1>
      <p className="mt-3 text-muted-foreground">
        {t("Mariage, anniversaire, baptême, baby shower ou événement d'entreprise : nos pâtissiers travaillent à partir de votre idée.")}
      </p>
      <ol className="mt-8 space-y-4">
        {[
          { t: "1. Décrivez votre idée", d: "Occasion, nombre de portions, saveurs, couleurs, inspiration visuelle et date souhaitée." },
          { t: "2. Recevez une proposition", d: "La pâtisserie revient avec une faisabilité, un prix et un délai." },
          { t: "3. Confirmez votre création", d: "Vous validez la proposition finale avant la production." },
        ].map((s) => (
          <li key={s.t} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="font-semibold">{t(s.t)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t(s.d)}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-xs text-muted-foreground">
        {t("Prévoyez plus de délai qu'une commande standard : les créations sur mesure ne sont pas garanties le jour même.")}
      </p>
      <div className="mt-8">
        <Link to="/devis" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">{t("Obtenir un devis")}</Link>
      </div>
    </article>
  );
}
