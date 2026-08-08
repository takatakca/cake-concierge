import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";

const CHIPS = [
  "Gâteau chocolat pour 12 personnes",
  "Cheesecake livré aujourd'hui",
  "Quelque chose aux fraises sous 80 $",
  "Cannolis",
];

/** Homepage entry point to the intelligent (and optionally vocal) search. */
export function HomeSearch() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const go = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    navigate({ to: "/recherche", search: { q: clean } });
  };
  return (
    <section className="mx-auto max-w-3xl px-4 pt-10">
      <h2 className="text-center font-display text-2xl sm:text-3xl">De quoi avez-vous envie aujourd'hui?</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Décrivez votre occasion, votre budget ou le nombre de personnes — nous cherchons dans le catalogue réel.
      </p>
      <div className="mt-5">
        <SmartSearchBar value={q} onChange={setQ} onSubmit={go} />
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => go(c)}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
          >
            {c}
          </button>
        ))}
      </div>
    </section>
  );
}
