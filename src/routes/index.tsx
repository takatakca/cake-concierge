import { createFileRoute, Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { bakeries, reviews } from "@/data/mock";
import { Hero } from "@/components/home/Hero";
import { OrderJourney } from "@/components/home/OrderJourney";
import { TrackerPreview } from "@/components/home/TrackerPreview";
import {
  TrackingLookup,
  KnowledgeGuides,
  CategoryRail,
  ProductRails,
  CustomCake,
  VendorSection,
  TrustStrip,
} from "@/components/home/Sections";
import { HomeSearch } from "@/components/home/HomeSearch";
import { NeedsNav } from "@/components/home/NeedsNav";
import { Reveal } from "@/lib/motion";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sucré — Livraison de gâteaux le jour même à Montréal" },
      {
        name: "description",
        content:
          "Commandez gâteaux, pâtisseries et desserts frais auprès de pâtisseries locales du Grand Montréal. Livraison le jour même, suivi en direct, ou cueillette en succursale.",
      },
      { property: "og:title", content: "Sucré — Livraison de gâteaux le jour même" },
      { property: "og:description", content: "Gâteaux artisanaux de pâtisseries locales, livrés le jour même avec suivi." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sweet-dash-now.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://sweet-dash-now.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Sucré",
          url: "https://sweet-dash-now.lovable.app/",
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <HomeSearch />
      <TrustStrip />
      <NeedsNav />
      <CategoryRail />

      <ProductRails />
      <OrderJourney />
      <TrackerPreview />
      <TrackingLookup />
      <KnowledgeGuides />
      <CustomCake />

      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal>
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl">Nos succursales</h2>
            <Link to="/bakeries" className="text-sm font-medium text-primary hover:underline">Toutes →</Link>
          </div>
        </Reveal>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {bakeries.map((b) => (
            <Link
              key={b.slug}
              to="/bakeries/$slug"
              params={{ slug: b.slug }}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <div className="aspect-[3/2] overflow-hidden">
                <img src={b.cover} alt={b.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-xl">{b.name}</h3>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    {b.rating}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{b.area}</p>
                <p className="mt-3 text-sm text-muted-foreground">{b.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal>
          <h2 className="font-display text-3xl">Apprécié par nos clients</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex gap-0.5 text-primary">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed">« {r.text} »</blockquote>
              <figcaption className="mt-3 text-xs font-medium text-muted-foreground">— {r.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <VendorSection />
    </>
  );
}
