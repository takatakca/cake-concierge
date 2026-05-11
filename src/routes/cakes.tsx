import { createFileRoute, Link } from "@tanstack/react-router";
import { CakeCard } from "@/components/site/CakeCard";
import { cakes, categories } from "@/data/mock";
import { z } from "zod";

const search = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/cakes")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Browse cakes — Crumb" },
      { name: "description", content: "Browse same-day cakes from local bakeries by category, dietary needs, and occasion." },
      { property: "og:title", content: "Browse cakes — Crumb" },
      { property: "og:description", content: "Same-day cakes from local bakeries." },
    ],
  }),
  component: CakesPage,
});

function CakesPage() {
  const { category } = Route.useSearch();
  const filtered = category ? cakes.filter((c) => c.category === category) : cakes;
  const active = categories.find((c) => c.slug === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">Cakes</p>
        <h1 className="mt-1 font-display text-4xl">{active ? active.name : "All cakes"}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {active ? active.blurb : "Same-day cakes from independent bakeries near you."}
        </p>
      </div>

      <div className="mt-6 -mx-4 overflow-x-auto px-4">
        <div className="flex w-max gap-2 pb-2">
          <Link
            to="/cakes"
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${!category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/cakes"
              search={{ category: c.slug }}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => <CakeCard key={c.slug} cake={c} />)}
      </div>

      {filtered.length === 0 && (
        <p className="mt-12 text-center text-sm text-muted-foreground">No cakes in this category yet.</p>
      )}
    </div>
  );
}
