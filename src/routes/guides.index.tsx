import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: "Guides pâtisserie — bien choisir votre gâteau | INNTIME" },
      { name: "description", content: "Tailles, portions, conservation, livraison le jour même et gâteaux personnalisés : nos guides pour commander le bon gâteau." },
      { property: "og:title", content: "Guides pâtisserie — bien choisir votre gâteau" },
      { property: "og:description", content: "Tailles, portions, conservation et commandes personnalisées expliquées simplement." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://inntime.ca/guides" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://inntime.ca/guides" }],
  }),
  component: GuidesIndex,
});

export const GUIDES = [
  { to: "/guides/tailles-de-gateaux", t: "Quelle taille choisir?", d: "6\", 8\" ou 10\" — portions approximatives et repères simples." },
  { to: "/guides/livraison-le-jour-meme", t: "Commander le jour même", d: "Heures limites, préparation, cueillette et suivi du livreur." },
  { to: "/guides/gateau-personnalise", t: "Commander un gâteau personnalisé", d: "Comment décrire votre idée et obtenir une proposition." },
  { to: "/guides/conservation", t: "Transport et conservation", d: "Réfrigération, température de service et manipulation fragile." },
] as const;

function GuidesIndex() {
  const t = useText();
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Bien choisir votre gâteau")}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        {t("Des repères clairs pour choisir la bonne taille, commander à temps et conserver votre gâteau. Les portions indiquées sont approximatives.")}
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.to}
            to={g.to}
            className="group rounded-2xl border border-border bg-card p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <h2 className="font-display text-xl">{t(g.t)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(g.d)}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
              {t("Lire le guide")} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
