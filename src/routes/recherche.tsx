import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { CakeCard } from "@/components/site/CakeCard";
import { interpretSearch } from "@/lib/ai-search.functions";
import { interpretLocally, sizesForServings, type SearchConstraints } from "@/lib/search-constraints";
import { fallbackSuggestions, searchCatalogue, type SearchHit } from "@/lib/catalogue-search";
import { isEnabled } from "@/lib/feature-flags";
import { Sparkles } from "lucide-react";
import { getPublicCatalog } from "@/lib/catalogue.functions";

const SearchParams = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/recherche")({
  validateSearch: SearchParams,
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Recherche intelligente de gâteaux | INNTIME" },
      {
        name: "description",
        content:
          "Décrivez ce que vous cherchez — saveur, nombre de personnes, budget, livraison aujourd'hui — et trouvez le bon gâteau dans notre catalogue réel.",
      },
      { property: "og:title", content: "Recherche intelligente de gâteaux | INNTIME" },
      { property: "og:description", content: "Trouvez le bon gâteau par saveur, portions, budget ou livraison le jour même." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const EXAMPLES = [
  "Un gâteau chocolat pour 12 personnes",
  "Quelque chose aux fraises sous 80 $",
  "Un cheesecake pour l'anniversaire de ma mère",
  "Je veux des cannolis",
  "Montre-moi quelque chose sans chocolat",
];

const REFINEMENTS: { label: string; apply: (c: SearchConstraints) => SearchConstraints }[] = [
  { label: "Moins cher", apply: (c) => ({ ...c, budget_max: Math.max(30, Math.floor((c.budget_max ?? 90) * 0.75)) }) },
  { label: "Plus chocolaté", apply: (c) => ({ ...c, flavours: [...new Set([...c.flavours, "chocolat"])] }) },
  { label: "Aux fruits", apply: (c) => ({ ...c, flavours: [...new Set([...c.flavours, "fruits"])] }) },
  { label: "Cheesecake", apply: (c) => ({ ...c, categories: [...new Set([...c.categories, "gateaux-fromage"])] }) },
  { label: "Livraison aujourd'hui", apply: (c) => ({ ...c, same_day: true }) },
  { label: "Plus grand", apply: (c) => ({ ...c, sizes: ['10"'] }) },
];

const SERVING_BUCKETS: { label: string; servings: number }[] = [
  { label: "1–5", servings: 5 },
  { label: "6–8", servings: 8 },
  { label: "9–12", servings: 12 },
  { label: "13–20", servings: 20 },
  { label: "20+", servings: 24 },
];

const BUDGETS = [
  { label: "Moins de 50 $", max: 50 },
  { label: "50–75 $", max: 75 },
  { label: "75–100 $", max: 100 },
  { label: "100 $ +", max: null as number | null },
];

function SearchPage() {
  const { products } = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/recherche" });
  const runAi = useServerFn(interpretSearch);

  const [input, setInput] = useState(q ?? "");
  const [constraints, setConstraints] = useState<SearchConstraints | null>(null);
  const [busy, setBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiDown, setAiDown] = useState(false);

  const run = async (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    navigate({ search: { q: clean }, replace: true });
    setBusy(true);
    setAiNote(null);
    let next = interpretLocally(clean);
    if (isEnabled("AI_SEARCH_ENABLED")) {
      try {
        next = await runAi({ data: { query: clean } });
        setAiDown(false);
        setAiNote(next.customer_message || null);
      } catch {
        setAiDown(true);
      }
    }
    setConstraints(next);
    setBusy(false);
  };

  // Run the query coming from the URL on first load.
  useEffect(() => {
    if (q && !constraints) void run(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const hits: SearchHit[] = useMemo(
    () => (constraints ? searchCatalogue(constraints, products) : []),
    [constraints, products],
  );
  const alternatives = useMemo(
    () => (constraints && hits.length === 0 ? fallbackSuggestions(constraints, products) : []),
    [constraints, hits.length, products],
  );

  const refine = (fn: (c: SearchConstraints) => SearchConstraints) => {
    if (!constraints) return;
    setConstraints(fn(constraints));
    setAiNote(null);
  };

  const sizeAdvice =
    constraints?.servings != null
      ? `Pour environ ${constraints.servings} personnes, les formats ${sizesForServings(constraints.servings).join(" et ")} conviennent. Portions approximatives.`
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl">Trouvez le bon gâteau</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Écrivez ou dictez votre demande. Les résultats proviennent uniquement de notre catalogue réel, avec les prix
        actuels.
      </p>

      <div className="mt-5">
        <SmartSearchBar value={input} onChange={setInput} onSubmit={run} busy={busy} autoFocus />
      </div>

      {!constraints && (
        <div className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <button
              key={e}
              onClick={() => {
                setInput(e);
                void run(e);
              }}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs hover:bg-muted"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">Pour combien de personnes?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SERVING_BUCKETS.map((b) => (
              <button
                key={b.label}
                onClick={() =>
                  setConstraints((c) => ({ ...(c ?? interpretLocally(input)), servings: b.servings }))
                }
                className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
              >
                {b.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Portions approximatives.</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">Quel est votre budget?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button
                key={b.label}
                onClick={() =>
                  setConstraints((c) => ({ ...(c ?? interpretLocally(input)), budget_max: b.max }))
                }
                className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted"
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {aiDown && (
        <p className="mt-4 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          L'assistance intelligente est momentanément indisponible — la recherche classique reste active.
        </p>
      )}

      {(aiNote || sizeAdvice) && (
        <div className="mt-5 flex gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <div className="text-sm">
            {aiNote && <p>{aiNote}</p>}
            {sizeAdvice && <p className={aiNote ? "mt-1 text-muted-foreground" : ""}>{sizeAdvice}</p>}
            {constraints?.follow_up_question && (
              <p className="mt-1 text-muted-foreground">{constraints.follow_up_question}</p>
            )}
          </div>
        </div>
      )}

      {constraints && (
        <div className="mt-5 flex flex-wrap gap-2">
          {REFINEMENTS.map((r) => (
            <button
              key={r.label}
              onClick={() => refine(r.apply)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs hover:bg-muted"
            >
              {r.label}
            </button>
          ))}
          <button
            onClick={() => {
              setConstraints(null);
              setAiNote(null);
            }}
            className="rounded-full px-3 py-1.5 text-xs text-muted-foreground underline"
          >
            Réinitialiser
          </button>
        </div>
      )}

      {constraints && (
        <section className="mt-8">
          {hits.length > 0 ? (
            <>
              <h2 className="text-sm font-semibold text-muted-foreground">
                {hits.length} produit{hits.length > 1 ? "s" : ""} disponible{hits.length > 1 ? "s" : ""}
              </h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {hits.map((h) => (
                  <CakeCard key={h.cake.slug} cake={h.cake} />
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="text-sm">
                Je n'ai pas trouvé exactement ce modèle, mais voici les options les plus proches.
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {alternatives.map((h) => (
                  <CakeCard key={h.cake.slug} cake={h.cake} />
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
