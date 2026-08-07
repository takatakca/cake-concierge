import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Truck, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/suivi")({
  head: () => ({
    meta: [
      { title: "Suivre une commande — Sucré" },
      { name: "description", content: "Entrez votre lien ou votre code de suivi pour voir l'état de préparation et la livraison de votre commande Sucré." },
      { property: "og:title", content: "Suivre une commande — Sucré" },
      { property: "og:description", content: "Suivez la préparation et la livraison de votre gâteau." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sweet-dash-now.lovable.app/suivi" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://sweet-dash-now.lovable.app/suivi" }],
  }),
  component: Page,
});

function extractToken(input: string) {
  const raw = input.trim();
  if (!raw) return null;
  const fromUrl = raw.match(/\/track\/([A-Za-z0-9_-]{12,})/);
  const token = fromUrl ? fromUrl[1] : raw;
  return /^[A-Za-z0-9_-]{12,}$/.test(token) ? token : null;
}

function Page() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-display text-3xl">Vous avez déjà commandé?</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Collez le lien de suivi reçu par courriel, ou entrez votre code de suivi.
      </p>
      <form
        className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          const token = extractToken(value);
          if (!token) {
            setError("Code de suivi invalide. Vérifiez le lien reçu par courriel.");
            return;
          }
          setError(null);
          navigate({ to: "/track/$token", params: { token } });
        }}
      >
        <label className="block text-sm font-medium" htmlFor="token">
          Lien ou code de suivi
        </label>
        <input
          id="token"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://…/track/abc123…"
          className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {error && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-destructive">
            <AlertCircle className="h-3.5 w-3.5" /> {error}
          </p>
        )}
        <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
          <Truck className="h-4 w-4" /> Suivre ma commande
        </button>
      </form>
      <p className="mt-4 text-xs text-muted-foreground">
        Le suivi est protégé par un code unique et impossible à deviner. Si votre commande est déjà livrée ou annulée,
        la page de suivi l'indiquera. Aucun accès à votre compte n'est requis.
      </p>
    </div>
  );
}
