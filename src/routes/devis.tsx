import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useText } from "@/components/site/StorefrontPreferences";
import { getPublicCatalog } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/devis")({
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Obtenir un devis — Gâteaux personnalisés INNTIME" },
      { name: "description", content: "Demandez un devis pour un gâteau personnalisé : anniversaire, mariage, baptême, événement d'entreprise." },
      { property: "og:title", content: "Obtenir un devis — Gâteaux personnalisés" },
      { property: "og:description", content: "Devis pour gâteaux sur mesure en quelques minutes." },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const t = useText();
  const { bakeries } = Route.useLoaderData();
  const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<"pickup" | "delivery">("delivery");



  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm text-primary">{t("Gâteau personnalisé")}</p>
      <h1 className="mt-2 font-display text-4xl">{t("Obtenir un devis")}</h1>
      <p className="mt-3 text-muted-foreground">
        {t("Décrivez votre événement et nos pâtissiers vous proposeront un gâteau sur mesure.")}
      </p>

      <form
        onSubmit={(e) => { e.preventDefault(); setSubmissionNotice(t("Aucune demande n’a été envoyée : le canal de réception du commerce n’est pas encore configuré.")); }}
        className="mt-8 grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card md:grid-cols-2"
      >
        <Field label={t("Nom complet")} name="name" required />
        <Field label={t("Téléphone")} name="phone" type="tel" required />
        <Field label={t("Courriel")} name="email" type="email" required className="md:col-span-2" />
        <Field label={t("Date de l'événement")} name="date" type="date" required />
        <div>
          <Label>{t("Mode")}</Label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["delivery", "pickup"] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-xl border p-2.5 text-sm transition ${mode === m ? "border-primary bg-primary/5 font-medium" : "border-border bg-background"}`}
              >
                {m === "delivery" ? t("Livraison") : t("Cueillette")}
              </button>
            ))}
          </div>
        </div>
        {mode === "delivery" && (
          <Field label={t("Adresse de livraison")} name="address" required className="md:col-span-2" />
        )}
        <Field label={t("Nombre d'invités")} name="guests" type="number" required />
        <div>
          <Label>{t("Format souhaité")}</Label>
          <select name="size" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary">
            <option>6"</option><option>8"</option><option>10"</option><option>{t("2 étages")}</option><option>{t("3 étages")}</option><option>{t("Autre")}</option>
          </select>
        </div>
        <Field label={t("Saveur")} name="flavour" placeholder={t("Vanille, chocolat, fruit...")} />
        <Field label={t("Thème")} name="theme" placeholder={t("Princesse, sport, élégant...")} />
        <div className="md:col-span-2">
          <Label>{t("Photo d'inspiration (optionnel)")}</Label>
          <input type="file" accept="image/*" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm" />
        </div>
        <Field label={t("Budget approximatif")} name="budget" placeholder={t("ex: 100 $")} />
        <div>
          <Label>{t("Succursale préférée")}</Label>
          <select name="bakery" className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary">
            <option value="">{t("Peu importe")}</option>
            {bakeries.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <Label>{t("Détails / message")}</Label>
          <textarea name="details" rows={4} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary" placeholder={t("Décrivez votre vision du gâteau...")} />
        </div>
        {submissionNotice && <p role="alert" className="md:col-span-2 rounded-xl border border-border bg-muted p-3 text-sm text-muted-foreground">{submissionNotice}</p>}
        <button disabled className="mt-2 cursor-not-allowed rounded-full bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground md:col-span-2">
          {t("Demande en ligne indisponible")}
        </button>
      </form>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-semibold">{children}</label>;
}
function Field({ label, name, type = "text", required, placeholder, className }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; className?: string }) {
  return (
    <div className={className}>
      <Label>{label}{required && <span className="text-primary"> *</span>}</Label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}
