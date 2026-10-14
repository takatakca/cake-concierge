import { EMPTY_CONSTRAINTS, type SearchConstraints } from "@/lib/search-constraints";

const ENDPOINT = "https://ai.gateway.lovable.dev/v1/responses";
const MODEL = "openai/gpt-5.6-sol";

const SYSTEM = `Tu es le concierge d'achat de INNTIME, une marketplace de gâteaux et pâtisseries à Montréal.
Ton rôle: transformer la demande du client en contraintes de recherche structurées.
Tu n'inventes JAMAIS de produit, de prix, de disponibilité, de promotion, de délai de livraison ou de politique.
Tu ne retournes que des contraintes; l'application fait la recherche réelle dans le catalogue.
Saveurs possibles: chocolat, fraise, fruits, vanille, citron, caramel, fromage, cafe, pistache.
Catégories possibles: gateaux-6, gateaux-8, gateaux-10, gateaux-fromage, gateaux-fromage-10, patisseries,
viennoiseries, cupcakes, biscuits-biscotti, pizza-froide, gateaux-fetes, fete-meres, fete-peres, signature, pain, sauces.
Tailles possibles: 6", 8", 10".
Portions approximatives: 6" ≈ 6-8, 8" ≈ 10-12, 10" ≈ 16-20.
customer_message: une phrase courte, chaleureuse, en français (ou anglais si le client écrit en anglais),
qui explique la recommandation de format sans citer de prix ni promettre une livraison.
follow_up_question: au plus une question utile, sinon null.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    flavours: { type: "array", items: { type: "string" } },
    categories: { type: "array", items: { type: "string" } },
    sizes: { type: "array", items: { type: "string" } },
    servings: { type: ["integer", "null"] },
    budget_max: { type: ["number", "null"] },
    same_day: { type: "boolean" },
    exclude: { type: "array", items: { type: "string" } },
    occasion: { type: ["string", "null"] },
    follow_up_question: { type: ["string", "null"] },
    customer_message: { type: "string" },
  },
  required: [
    "flavours",
    "categories",
    "sizes",
    "servings",
    "budget_max",
    "same_day",
    "exclude",
    "occasion",
    "follow_up_question",
    "customer_message",
  ],
} as const;

/** Reads the streamed Responses API SSE body and returns the final text. */
async function readStream(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let buffer = "";
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const evt = JSON.parse(payload) as {
          type?: string;
          delta?: string;
          response?: { output_text?: string };
        };
        if (evt.type === "response.output_text.delta" && typeof evt.delta === "string") out += evt.delta;
        if (evt.type === "response.completed" && evt.response?.output_text) out = evt.response.output_text;
      } catch {
        /* ignore malformed keepalive frames */
      }
    }
  }
  return out;
}

export async function interpretQuery(query: string): Promise<SearchConstraints> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI_UNAVAILABLE");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": key,
      "X-Lovable-AIG-SDK": "fetch",
    },
    body: JSON.stringify({
      model: MODEL,
      stream: true,
      instructions: SYSTEM,
      input: [{ role: "user", content: [{ type: "input_text", text: query }] }],
      text: {
        format: {
          type: "json_schema",
          name: "search_constraints",
          strict: true,
          schema: SCHEMA,
        },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("RATE_LIMITED");
    if (res.status === 402) throw new Error("CREDITS_EXHAUSTED");
    throw new Error(`AI_ERROR ${res.status} ${body}`);
  }

  const text = await readStream(res);
  let parsed: Partial<SearchConstraints> = {};
  try {
    parsed = JSON.parse(text) as Partial<SearchConstraints>;
  } catch {
    throw new Error("AI_BAD_OUTPUT");
  }

  return {
    ...EMPTY_CONSTRAINTS,
    query,
    flavours: parsed.flavours ?? [],
    categories: parsed.categories ?? [],
    sizes: parsed.sizes ?? [],
    servings: parsed.servings ?? null,
    budget_max: parsed.budget_max ?? null,
    same_day: parsed.same_day ?? false,
    exclude: parsed.exclude ?? [],
    occasion: parsed.occasion ?? null,
    follow_up_question: parsed.follow_up_question ?? null,
    customer_message: parsed.customer_message ?? "",
  };
}
