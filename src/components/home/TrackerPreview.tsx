import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Store, Bike, MapPin, Clock, Play } from "lucide-react";
import { Reveal, usePrefersReducedMotion, useActiveInView, MOTION } from "@/lib/motion";

const DEMO_STEPS = [
  "Commande acceptée",
  "En préparation",
  "Prête pour la cueillette",
  "Livreur assigné",
  "Récupérée",
  "En route",
  "Livrée",
];

export function TrackerPreview() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduced = usePrefersReducedMotion();
  const { ref, active } = useActiveInView<HTMLDivElement>();

  useEffect(() => {
    if (reduced || !active || !auto) return;
    const id = setInterval(() => setI((v) => (v + 1) % DEMO_STEPS.length), 2000);
    return () => clearInterval(id);
  }, [reduced, active, auto]);

  const progress = i / (DEMO_STEPS.length - 1);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16" ref={ref}>
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">Aperçu du suivi</span>
            <h2 className="mt-3 font-display text-3xl">Suivez chaque étape, jusqu'à votre porte.</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Démonstration du parcours de livraison. Aucune donnée de commande réelle n'est affichée ici.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setAuto(true);
                setI(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold"
            >
              <Play className="h-4 w-4" /> Voir une démo du suivi
            </button>
            <Link to="/suivi" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Suivre ma commande
            </Link>
          </div>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-secondary/40 p-5 shadow-card">
          <div className="relative h-56 sm:h-64">
            {/* map-style grid */}
            <div
              className="absolute inset-0 rounded-2xl opacity-50"
              style={{
                backgroundImage:
                  "linear-gradient(to right, color-mix(in oklab, var(--border) 80%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 80%, transparent) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
              aria-hidden
            />
            <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full" aria-hidden>
              <path
                d="M40 160 C 120 160, 130 60, 210 60 S 320 110, 360 44"
                fill="none"
                stroke="var(--color-primary)"
                strokeOpacity="0.35"
                strokeWidth="3"
                strokeDasharray="6 8"
              />
              <path
                d="M40 160 C 120 160, 130 60, 210 60 S 320 110, 360 44"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - progress}
                style={reduced ? undefined : { transition: `stroke-dashoffset ${MOTION.slow}ms ${MOTION.ease}` }}
              />
            </svg>

            <Marker className="left-[6%] bottom-[12%]" Icon={Store} label="Pâtisserie" />
            <Marker className="right-[6%] top-[10%]" Icon={MapPin} label="Vous" />
            <div
              className="absolute grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft"
              style={{
                left: `${8 + progress * 78}%`,
                top: `${70 - progress * 50}%`,
                transition: reduced ? undefined : `all ${MOTION.slow}ms ${MOTION.ease}`,
              }}
              aria-hidden
            >
              <Bike className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Clock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Statut de démonstration</p>
              <p className="truncate text-sm font-semibold">{DEMO_STEPS[i]}</p>
            </div>
            <span className="ml-auto rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">Exemple · ETA 42 min</span>
          </div>
        </div>

        <ol className="rounded-3xl border border-border bg-card p-5 shadow-card">
          {DEMO_STEPS.map((s, idx) => (
            <li key={s} className="flex items-start gap-3 py-2">
              <span
                className={
                  "mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold " +
                  (idx <= i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")
                }
              >
                {idx + 1}
              </span>
              <span className={"text-sm " + (idx === i ? "font-semibold" : idx < i ? "text-muted-foreground" : "text-muted-foreground/70")}>
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Marker({ className, Icon, label }: { className: string; Icon: typeof Store; label: string }) {
  return (
    <div className={`absolute ${className} flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 shadow-card`}>
      <Icon className="h-3.5 w-3.5 text-primary" />
      <span className="text-[11px] font-medium">{label}</span>
    </div>
  );
}
