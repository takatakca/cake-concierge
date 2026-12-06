import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { findVerifiedProducts } from "@/lib/verified-catalog";

const ENDPOINT = "https://ai.gateway.lovable.dev/v1/responses";
const MODEL = "openai/gpt-5.6-sol";

export type ConciergeSource = { kind: "knowledge" | "catalogue" | "modifiers" | "bakeries"; ref: string };
export type ConciergeAnswer = {
  answer: string;
  sources: ConciergeSource[];
  suggestions: Array<{ slug: string; name: string; price: number; size: string }>;
};

type KnowledgeRow = {
  title: string;
  slug: string;
  category: string;
  short_answer: string | null;
  content: string;
  keywords: string[];
};

function serverPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function scoreEntry(entry: KnowledgeRow, q: string): number {
  const hay = `${entry.title} ${entry.short_answer ?? ""} ${entry.keywords.join(" ")}`.toLowerCase();
  let score = 0;
  for (const token of q.toLowerCase().split(/[^a-z0-9à-ÿ]+/).filter((t) => t.length > 3)) {
    if (hay.includes(token)) score += 2;
    if (entry.content.toLowerCase().includes(token)) score += 1;
  }
  return score;
}

/** Retrieval layer: knowledge base + real catalogue facts. */
async function retrieve(question: string) {
  const supabase = serverPublicClient();
  const { data } = await supabase
    .from("knowledge_entries")
    .select("title,slug,category,short_answer,content,keywords")
    .eq("status", "published")
    .limit(60);

  const entries = ((data ?? []) as KnowledgeRow[])
    .map((e) => ({ e, s: scoreEntry(e, question) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .filter((x) => x.s > 0)
    .map((x) => x.e);

  // Only rows actually read from the authorized merchant database may be
  // described as purchasable. Never use @/data/mock or pretend it is LIVE.
  const [productsResult, bakeriesResult] = await Promise.all([
    supabase.from("products")
      .select("id,slug,name,bakery_id,base_price_cents,active")
      .eq("active", true).limit(200),
    supabase.from("bakeries")
      .select("id,name,area,active")
      .eq("active", true).limit(100),
  ]);
  if (productsResult.error || bakeriesResult.error) {
    throw new Error("LIVE_CATALOG_UNAVAILABLE");
  }
  const verifiedBakeries = bakeriesResult.data ?? [];
  const matched = findVerifiedProducts(
    question, productsResult.data ?? [], verifiedBakeries,
  );
  return { entries, matched, verifiedBakeries };
}

export async function askConcierge(question: string): Promise<ConciergeAnswer> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI_UNAVAILABLE");

  const { entries, matched, verifiedBakeries } = await retrieve(question);

  const sources: ConciergeSource[] = [
    ...entries.map((e) => ({ kind: "knowledge" as const, ref: e.slug })),
    ...matched.map((m) => ({ kind: "catalogue" as const, ref: m.slug })),
  ];

  const context = [
    "### BASE DE CONNAISSANCES APPROUVÉE",
    entries.length
      ? entries.map((e) => `- [${e.slug}] ${e.title}: ${e.short_answer ?? ""}\n${e.content}`).join("\n")
      : "(aucune entrée pertinente)",
    "",
    "### PRODUITS ACTIFS DANS LA BASE INNTIME (prix de base en CAD, livraison à confirmer)",
    matched.length
      ? matched.map((m) => `- [${m.slug}] ${m.name} — prix de base ${m.price.toFixed(2)} $ — livraison non confirmée`).join("\n")
      : "(aucun produit correspondant)",
    "",
    "### OPTIONS",
    "(Aucune option ou supplément sans configuration marchande vérifiée dans la base.)",
    "",
    "### SUCCURSALES ACTIVES",
    verifiedBakeries.length
      ? verifiedBakeries.map((b) => `- ${b.name} (${b.area ?? "zone non renseignée"})`).join("\n")
      : "(aucune succursale vérifiée)",
  ].join("\n");

  const system = `Tu es le Concierge INNTIME, conseiller d'une pâtisserie de Montréal.
RÈGLE ABSOLUE: tu réponds UNIQUEMENT à partir du contexte fourni.
Tu n'inventes JAMAIS: prix, produit, inventaire, disponibilité, délai de livraison précis, heures d'ouverture, politique, rabais.
Si l'information n'est pas dans le contexte, dis-le simplement et propose de contacter le support ou de consulter le catalogue.
Réponds en français (ou en anglais si la question est en anglais), en 2 à 4 phrases, ton chaleureux et professionnel.
Ne promets jamais une heure de livraison; dis que le délai est confirmé au paiement.`;

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      instructions: system,
      input: [{ role: "user", content: [{ type: "input_text", text: `CONTEXTE:\n${context}\n\nQUESTION: ${question}` }] }],
    }),
  });

  if (!res.ok) {
    if (res.status === 429) throw new Error("RATE_LIMITED");
    if (res.status === 402) throw new Error("CREDITS_EXHAUSTED");
    throw new Error(`AI_ERROR ${res.status}`);
  }

  const json = (await res.json()) as {
    output_text?: string;
    output?: Array<{ content?: Array<{ text?: string }> }>;
  };
  const answer =
    json.output_text ??
    json.output?.flatMap((o) => o.content ?? []).map((c) => c.text ?? "").join("") ??
    "";

  return {
    answer: answer.trim() || "Je n'ai pas trouvé cette information dans nos ressources. Notre équipe support peut vous répondre directement.",
    sources,
    // The current /cakes/$slug storefront still uses static preview data.
    // Do not emit purchase links into that preview for verified DB records
    // until the catalog and product routes both use these live records.
    suggestions: [],
  };
}
