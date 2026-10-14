import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Truck, CreditCard, Ruler, LifeBuoy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Centre d'aide — INNTIME" },
      { name: "description", content: "Réponses vérifiées sur la livraison le jour même, les tailles de gâteaux, les options et le suivi de commande." },
      { property: "og:title", content: "Centre d'aide — INNTIME" },
      { property: "og:description", content: "Livraison, tailles, options, paiement et suivi : toutes les réponses officielles de INNTIME." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SupportPage,
});

type Entry = { id: string; slug: string; title: string; category: string; short_answer: string | null; content: string };

const SHORTCUTS = [
  { to: "/suivi", label: "Suivre une commande", Icon: Truck },
  { to: "/guides/tailles-de-gateaux", label: "Choisir la bonne taille", Icon: Ruler },
  { to: "/guides/livraison-le-jour-meme", label: "Livraison le jour même", Icon: Truck },
  { to: "/faq", label: "Questions fréquentes", Icon: BookOpen },
  { to: "/contact", label: "Parler à un humain", Icon: LifeBuoy },
  { to: "/cart", label: "Problème de paiement", Icon: CreditCard },
] as const;

function SupportPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("knowledge_entries")
      .select("id,slug,title,category,short_answer,content")
      .eq("status", "published")
      .order("category")
      .then(({ data }) => {
        setEntries((data ?? []) as Entry[]);
        setLoading(false);
      });
  }, []);

  const filtered = q.trim()
    ? entries.filter((e) => `${e.title} ${e.short_answer ?? ""} ${e.content}`.toLowerCase().includes(q.toLowerCase()))
    : entries;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-3xl sm:text-4xl">Centre d'aide</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Toutes nos réponses officielles. Le Concierge INNTIME s'appuie exactement sur ces mêmes informations.
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {SHORTCUTS.map(({ to, label, Icon }) => (
          <Link key={label} to={to} className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
            <Icon className="h-4 w-4 shrink-0 text-primary" /> {label}
          </Link>
        ))}
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Rechercher dans l'aide…"
        aria-label="Rechercher dans le centre d'aide"
        className="mt-8 w-full rounded-full border border-border bg-card px-5 py-3 text-sm outline-none focus:border-primary"
      />

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Chargement…</p>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Aucune réponse pour « {q} ». <Link to="/contact" className="text-primary underline">Écrivez-nous</Link> et nous répondrons directement.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((e) => (
            <details key={e.id} className="group rounded-2xl border border-border bg-card p-5 shadow-card">
              <summary className="cursor-pointer list-none font-display text-lg">
                {e.title}
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 align-middle text-[11px] font-sans text-muted-foreground">{e.category}</span>
              </summary>
              {e.short_answer && <p className="mt-2 text-sm font-medium">{e.short_answer}</p>}
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{e.content}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
