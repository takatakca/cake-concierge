import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LifeBuoy, X, Cake, Ruler, Truck, Sparkles, Mail } from "lucide-react";

const OPTIONS = [
  { to: "/cakes", label: "Trouver un gâteau", Icon: Cake },
  { to: "/guides/tailles-de-gateaux", label: "Choisir la taille", Icon: Ruler },
  { to: "/suivi", label: "Suivre une commande", Icon: Truck },
  { to: "/devis", label: "Obtenir un devis", Icon: Sparkles },
  { to: "/contact", label: "Contacter le support", Icon: Mail },
] as const;

/** Guided help menu — not an AI chatbot, just shortcuts to real pages. */
export function AssistanceMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-16 right-4 z-30 flex flex-col items-end gap-2 sm:bottom-5">
      {open && (
        <div
          role="dialog"
          aria-label="Aide rapide"
          className="w-64 overflow-hidden rounded-2xl border border-border bg-card shadow-soft animate-scale-in"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Besoin d'un coup de main?</p>
            <p className="text-xs text-muted-foreground">Choisissez ce que vous cherchez.</p>
          </div>
          <ul className="p-2">
            {OPTIONS.map(({ to, label, Icon }) => (
              <li key={label}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-muted"
                >
                  <Icon className="h-4 w-4 text-primary" /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Fermer l'aide" : "Ouvrir l'aide"}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {open ? <X className="h-4 w-4" /> : <LifeBuoy className="h-4 w-4" />}
        <span className="hidden sm:inline">Aide</span>
      </button>
    </div>
  );
}
