import { Link } from "@tanstack/react-router";
import { Reveal, stagger } from "@/lib/motion";
import { useText } from "@/components/site/StorefrontPreferences";

type Need = {
  label: string;
  hint: string;
  search: Record<string, string | number | boolean>;
};

const NEEDS: Need[] = [
  { label: "Il me le faut aujourd'hui", hint: "Livraison le jour même", search: { sameDay: true } },
  { label: "Un anniversaire", hint: "Gâteaux de fête", search: { q: "anniversaire" } },
  { label: "Pour 6 à 8 personnes", hint: 'Format 8"', search: { size: '8"' } },
  { label: "Pour 10 à 12 personnes", hint: 'Format 10"', search: { size: '10"' } },
  { label: "Du chocolat", hint: "Intense et classique", search: { type: "chocolat" } },
  { label: "Des fruits", hint: "Frais et léger", search: { type: "fruits" } },
  { label: "Un cheesecake", hint: "Fromage & ricotta", search: { type: "fromage" } },
  { label: "Petit budget", hint: "Moins de 60 $", search: { maxPrice: 60 } },
];

/** Need-based entry points — one click applies real catalogue filters. */
export function NeedsNav() {
  const t = useText();
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <Reveal>
        <h2 className="font-display text-3xl">{t("Qu'est-ce qu'il vous faut?")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("Un clic applique le filtre correspondant dans le catalogue réel.")}
        </p>
      </Reveal>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {NEEDS.map((n, i) => (
          <Reveal key={n.label} delay={stagger(i)}>
            <Link
              to="/cakes"
              search={n.search}
              className="flex h-full min-h-[92px] flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-soft motion-reduce:transition-none"
            >
              <span className="font-display text-lg leading-tight">{t(n.label)}</span>
              <span className="mt-2 text-xs text-muted-foreground">{t(n.hint)}</span>
            </Link>
          </Reveal>
        ))}
        <Reveal delay={stagger(NEEDS.length)}>
          <Link
            to="/devis"
            className="flex h-full min-h-[92px] flex-col justify-between rounded-2xl border border-primary/40 bg-primary/5 p-4 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft motion-reduce:transition-none"
          >
            <span className="font-display text-lg leading-tight">{t("Gâteau personnalisé")}</span>
            <span className="mt-2 text-xs text-muted-foreground">{t("Devis en 24 h")}</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
