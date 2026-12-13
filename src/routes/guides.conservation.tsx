import { createFileRoute, Link } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/guides/conservation")({
  head: () => ({
    meta: [
      { title: "Transporter et conserver un gâteau — guide | INNTIME" },
      { name: "description", content: "Conseils de transport, de réfrigération et de température de service pour garder votre gâteau impeccable jusqu'à la dégustation." },
      { property: "og:title", content: "Transporter et conserver un gâteau" },
      { property: "og:description", content: "Réfrigération, température de service et manipulation fragile." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://inntime.ca/guides/conservation" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://inntime.ca/guides/conservation" }],
  }),
  component: Page,
});

function Page() {
  const t = useText();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Transport et conservation")}</h1>
      <div className="mt-6 space-y-6 text-sm text-muted-foreground">
        <section>
          <h2 className="font-display text-2xl text-foreground">{t("Transport")}</h2>
          <p className="mt-2">
            {t("Gardez la boîte à plat, jamais inclinée, et évitez le coffre en pleine chaleur. Les instructions de manipulation fragile sont transmises au livreur, mais un transport soigné reste la meilleure protection.")}
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl text-foreground">{t("Réfrigération")}</h2>
          <p className="mt-2">
            {t("Les gâteaux à la crème et les cheesecakes se conservent au réfrigérateur, dans leur boîte, généralement 2 à 3 jours. Les viennoiseries se dégustent le jour même.")}
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl text-foreground">{t("Température de service")}</h2>
          <p className="mt-2">
            {t("Sortez le gâteau 20 à 30 minutes avant de servir : les saveurs et la texture se révèlent mieux à température ambiante.")}
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl text-foreground">{t("Allergies et ingrédients")}</h2>
          <p className="mt-2">
            {t("Les allergènes connus sont indiqués sur chaque fiche produit. Les ateliers manipulent noix, œufs, lait, gluten et soja : une absence totale de traces ne peut être garantie.")}
          </p>
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/faq" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold">FAQ</Link>
        <Link to="/guides" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold">{t("Tous les guides")}</Link>
      </div>
    </article>
  );
}
