import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShoppingBag, Sparkles, ChefHat, Package, Truck, MapPin, Home } from "lucide-react";
import { Reveal, usePrefersReducedMotion, useActiveInView } from "@/lib/motion";

const STEPS = [
  { Icon: ShoppingBag, t: "Choisissez", d: "Parcourez les gâteaux, cheesecakes et pâtisseries des ateliers locaux." },
  { Icon: Sparkles, t: "Personnalisez", d: "Format, saveur, coulis, message, bougies et accessoires." },
  { Icon: ChefHat, t: "La pâtisserie prépare", d: "L'atelier accepte la commande et commence la préparation." },
  { Icon: Package, t: "Un livreur récupère", d: "La boîte est scellée avec instructions de manipulation fragile." },
  { Icon: Truck, t: "Suivez en direct", d: "Statuts et position du livreur mis à jour tout au long du trajet." },
  { Icon: Home, t: "Recevez votre commande", d: "Livraison à votre porte, ou cueillette en succursale." },
];

export function OrderJourney() {
  const [i, setI] = useState(0);
  const reduced = usePrefersReducedMotion();
  const { ref, active } = useActiveInView<HTMLDivElement>();
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (reduced || !active || !auto) return;
    const id = setInterval(() => setI((v) => (v + 1) % STEPS.length), 3000);
    return () => clearInterval(id);
  }, [reduced, active, auto]);

  const Current = STEPS[i].Icon;

  return (
    <section id="comment-ca-marche" className="bg-secondary/40 py-16" ref={ref}>
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="font-display text-3xl">Comment ça marche</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            De la commande à votre porte, six étapes claires — sans surprises.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <ol className="grid gap-2 sm:grid-cols-2">
            {STEPS.map((s, idx) => (
              <li key={s.t}>
                <button
                  onClick={() => {
                    setI(idx);
                    setAuto(false);
                  }}
                  aria-current={i === idx}
                  className={
                    "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition " +
                    (i === idx ? "border-primary bg-card shadow-card" : "border-border bg-card/60 hover:bg-card")
                  }
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <s.Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">
                      {idx + 1}. {s.t}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{s.d}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <Current className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Étape {i + 1} sur {STEPS.length}</p>
                <p className="truncate font-display text-xl">{STEPS[i].t}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{STEPS[i].d}</p>

            <div className="mt-6 flex items-center gap-2" aria-hidden>
              {STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={"h-1.5 flex-1 rounded-full transition-colors " + (idx <= i ? "bg-primary" : "bg-muted")}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/cakes" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Commander
              </Link>
              <Link to="/how-it-works" className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold">
                <MapPin className="h-4 w-4" /> En savoir plus
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
