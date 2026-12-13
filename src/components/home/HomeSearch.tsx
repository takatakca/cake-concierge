import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { useText } from "@/components/site/StorefrontPreferences";

const CHIPS = [
  { label: "Chocolat", query: "Chocolat" },
  { label: "Pour 12 personnes", query: "Pour 12 personnes" },
  { label: "Aujourd'hui", query: "Aujourd'hui" },
  { label: "Moins de 80 $", query: "Moins de 80 $" },
  { label: "Anniversaire", query: "Anniversaire" },
];

/** Homepage entry point to the intelligent (and optionally vocal) search. */
export function HomeSearch() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const t = useText();
  const go = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    navigate({ to: "/recherche", search: { q: clean } });
  };
  return (
    <section className="mx-auto max-w-3xl px-4 pt-10">
      <h2 className="text-center font-display text-2xl sm:text-3xl">{t("Qu'est-ce qui vous ferait plaisir?")}</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {t("Décrivez votre occasion, votre budget ou le nombre de personnes — nous cherchons dans le catalogue réel.")}
      </p>
      <div className="mt-5">
        <SmartSearchBar value={q} onChange={setQ} onSubmit={go} />
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {CHIPS.map((c) => (
          <button
            key={c.label}
            onClick={() => go(c.query)}
            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
          >
            {t(c.label)}
          </button>
        ))}
      </div>
    </section>
  );
}
