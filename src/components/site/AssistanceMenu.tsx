import { useText } from "./StorefrontPreferences";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LifeBuoy, X, Cake, Ruler, Truck, Sparkles, Mail, Send, Loader2, BookOpen } from "lucide-react";
import { conciergeAsk } from "@/lib/concierge.functions";
import { track } from "@/lib/analytics";

const OPTIONS = [
  { to: "/cakes", label: "Trouver un gâteau", Icon: Cake },
  { to: "/guides/tailles-de-gateaux", label: "Choisir la taille", Icon: Ruler },
  { to: "/suivi", label: "Suivre une commande", Icon: Truck },
  { to: "/devis", label: "Obtenir un devis", Icon: Sparkles },
  { to: "/support", label: "Centre d'aide", Icon: BookOpen },
  { to: "/contact", label: "Contacter le support", Icon: Mail },
] as const;

type Answer = {
  answer: string;
  suggestions: Array<{ slug: string; name: string; price: number; size: string }>;
};

/**
 * Concierge INNTIME — guided shortcuts plus a grounded question box.
 * Answers come only from the approved knowledge base and the real catalogue;
 * the assistant never invents prices, stock or delivery promises.
 */
export function AssistanceMenu() {
  const t = useText();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ask = useServerFn(conciergeAsk);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (question.length < 3 || busy) return;
    setBusy(true);
    setError(null);
    setAnswer(null);
    track("search_started", { surface: "concierge" });
    try {
      const res = await ask({ data: { question } });
      setAnswer(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg.includes("RATE_LIMITED")
          ? "Trop de demandes en ce moment. Réessayez dans un instant."
          : msg.includes("CREDITS_EXHAUSTED")
            ? "Le concierge est temporairement indisponible. Notre équipe support peut vous aider."
            : "Le concierge est indisponible. Utilisez les raccourcis ci-dessous ou contactez le support.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+0.125rem)] right-0.5 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-4">
      {open && (
        <div
          id="storefront-concierge"
          role="dialog"
          aria-label="Concierge INNTIME"
          className="max-h-[70vh] w-[min(92vw,22rem)] overflow-y-auto rounded-2xl border border-border bg-card shadow-soft animate-scale-in"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Concierge INNTIME</p>
            <p className="text-xs text-muted-foreground">
              Posez une question — nous répondons à partir de nos guides et du catalogue réel.
            </p>
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-b border-border p-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ex.: quelle taille pour 20 personnes?"
              aria-label="Question au concierge"
              className="min-w-0 flex-1 rounded-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy}
              aria-label="Envoyer la question"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>

          <div aria-live="polite" className="px-4">
            {error && <p className="py-3 text-xs text-destructive">{error}</p>}
            {answer && (
              <div className="py-3">
                <p className="whitespace-pre-line text-sm leading-relaxed">{answer.answer}</p>
                {answer.suggestions.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {answer.suggestions.map((s) => (
                      <li key={s.slug}>
                        <Link
                          to="/cakes/$slug"
                          params={{ slug: s.slug }}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-xs hover:bg-muted"
                        >
                          <span className="truncate">{s.name}</span>
                          <span className="shrink-0 font-semibold">{s.price.toFixed(2)} $</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Réponse basée sur nos guides et le catalogue. Les délais exacts sont confirmés au paiement.
                </p>
              </div>
            )}
          </div>

          <ul className="border-t border-border p-2">
            {OPTIONS.map(({ to, label, Icon }) => (
              <li key={label}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-muted"
                >
                  <Icon className="h-4 w-4 text-primary" /> {t(label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-controls="storefront-concierge"
        aria-expanded={open}
        aria-label={t(open ? "Fermer le concierge" : "Ouvrir le concierge")}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-primary p-2 sm:px-4 sm:py-3 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {open ? <X className="h-4 w-4" /> : <LifeBuoy className="h-4 w-4" />}
        <span className="hidden sm:inline">Concierge</span>
      </button>
    </div>
  );
}
