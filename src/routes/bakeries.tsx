import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { getPublicCatalog } from "@/lib/catalogue.functions";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/bakeries")({
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Succursales — INNTIME" },
      { name: "description", content: "Nos commerces partenaires actuellement actifs." },
      { property: "og:title", content: "Succursales — INNTIME" },
      { property: "og:description", content: "Trouvez un commerce partenaire actif." },
    ],
  }),
  component: BakeriesPage,
});

function BakeriesPage() {
  const { bakeries } = Route.useLoaderData();
  const t = useText();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm text-muted-foreground">{t("Succursales")}</p>
      <h1 className="mt-1 font-display text-4xl">{t("Nos pâtissiers, près de chez vous.")}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {t("Commerces partenaires et informations publiés dans le catalogue.")}
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {bakeries.map((bakery) => (
          <Link key={bakery.slug} to="/bakeries/$slug" params={{ slug: bakery.slug }}
            className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:shadow-soft">
            <div className="aspect-[3/2] overflow-hidden bg-muted">
              {bakery.cover ? (
                <img src={bakery.cover} alt={bakery.name} loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">
                  {t("Photo non fournie par le commerce")}
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl">{bakery.name}</h3>
                {bakery.rating !== null && (
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />{bakery.rating.toFixed(1)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{bakery.area || t("Adresse non publiée")}</p>
              {bakery.blurb && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{bakery.blurb}</p>}
              <div className="mt-3 flex items-center gap-2 text-xs">
                {bakery.sameDay && <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">{t("Jour même")}</span>}
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3 w-3" /> {bakery.prepMins < 60 ? `${bakery.prepMins} min` : `${Math.round(bakery.prepMins / 60)} h`} {t("préparation")}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {bakeries.length === 0 && (
        <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          {t("Aucun commerce partenaire actif n'est actuellement publié.")}
        </p>
      )}
    </div>
  );
}
