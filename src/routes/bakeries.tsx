import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, Clock } from "lucide-react";
import { bakeries } from "@/data/mock";

export const Route = createFileRoute("/bakeries")({
  head: () => ({
    meta: [
      { title: "Succursales — INNTIME" },
      { name: "description", content: "Nos succursales partenaires dans le Grand Montréal." },
      { property: "og:title", content: "Succursales — INNTIME" },
      { property: "og:description", content: "Trouvez la pâtisserie la plus proche." },
    ],
  }),
  component: BakeriesPage,
});

function BakeriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm text-muted-foreground">Succursales</p>
      <h1 className="mt-1 font-display text-4xl">Nos pâtissiers, près de chez vous.</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Chaque succursale sur INNTIME est sélectionnée pour la qualité, l'hygiène et la fiabilité de la préparation jour-même.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {bakeries.map((b) => (
          <Link
            key={b.slug}
            to="/bakeries/$slug"
            params={{ slug: b.slug }}
            className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:shadow-soft"
          >
            <div className="aspect-[3/2] overflow-hidden">
              <img src={b.cover} alt={b.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">{b.name}</h3>
                <span className="inline-flex items-center gap-1 text-sm"><Star className="h-3.5 w-3.5 fill-primary text-primary" />{b.rating}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{b.area}</p>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{b.blurb}</p>
              <div className="mt-3 flex items-center gap-2 text-xs">
                {b.sameDay && <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">Jour même</span>}
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3 w-3" /> {b.prepMins < 60 ? `${b.prepMins} min` : `${Math.round(b.prepMins / 60)} h`} préparation
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
