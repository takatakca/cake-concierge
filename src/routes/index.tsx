import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { getPublicCatalog } from "@/lib/catalogue.functions";
import { Hero } from "@/components/home/Hero";
import { OrderJourney } from "@/components/home/OrderJourney";
import { TrackerPreview } from "@/components/home/TrackerPreview";
import {
  TrackingLookup, KnowledgeGuides, CategoryRail, ProductRails, CustomCake, VendorSection, TrustStrip,
} from "@/components/home/Sections";
import { HomeSearch } from "@/components/home/HomeSearch";
import { NeedsNav } from "@/components/home/NeedsNav";
import { Reveal } from "@/lib/motion";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/")({
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "INNTIME — Livraison de gâteaux le jour même à Montréal" },
      { name: "description", content: "Commandez les produits actuellement publiés par nos pâtisseries partenaires du Grand Montréal." },
      { property: "og:title", content: "INNTIME — Catalogue des pâtisseries partenaires" },
      { property: "og:description", content: "Produits et commerces actifs du catalogue INNTIME." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://inntime.ca/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://inntime.ca/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "INNTIME", url: "https://inntime.ca/" }),
    }],
  }),
  component: Index,
});

function Index() {
  const { products, bakeries, categories } = Route.useLoaderData();
  const t = useText();
  return (
    <>
      <Hero />
      <HomeSearch />
      <TrustStrip />
      <NeedsNav />
      <CategoryRail categories={categories} products={products} />
      <ProductRails products={products} categories={categories} />
      <OrderJourney />
      <TrackerPreview />
      <TrackingLookup />
      <KnowledgeGuides />
      <CustomCake />

      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal>
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl">{t("Nos succursales")}</h2>
            <Link to="/bakeries" className="text-sm font-medium text-primary hover:underline">{t("Toutes")} →</Link>
          </div>
        </Reveal>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {bakeries.slice(0, 3).map((bakery) => (
            <Link key={bakery.id} to="/bakeries/$slug" params={{ slug: bakery.slug }}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="aspect-[3/2] overflow-hidden bg-muted">
                {bakery.cover ? <img src={bakery.cover} alt={bakery.name} loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  : <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">{t("Photo non fournie")}</div>}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-xl">{bakery.name}</h3>
                  {bakery.rating !== null && <span className="inline-flex shrink-0 items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />{bakery.rating.toFixed(1)}
                  </span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{bakery.area || t("Adresse non publiée")}</p>
                {bakery.blurb && <p className="mt-3 text-sm text-muted-foreground">{bakery.blurb}</p>}
                <p className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {bakery.prepMins < 60 ? `${bakery.prepMins} min` : `${Math.round(bakery.prepMins / 60)} h`} {t("préparation")}
                </p>
              </div>
            </Link>
          ))}
        </div>
        {bakeries.length === 0 && <p className="mt-6 text-sm text-muted-foreground">{t("Aucun commerce partenaire actif n'est publié.")}</p>}
      </section>
      <VendorSection />
    </>
  );
}
