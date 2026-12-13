import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ShieldCheck,
  Store,
  Truck,
  PackageCheck,
  LifeBuoy,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Reveal, stagger } from "@/lib/motion";
import type { CatalogProduct } from "@/lib/catalogue.functions";
import { CakeCard } from "@/components/site/CakeCard";
import { useText } from "@/components/site/StorefrontPreferences";

/* ------------------------------- Tracking lookup ------------------------------ */

export function TrackingLookup() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const t = useText();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-4">
      <Reveal>
        <div className="grid gap-4 rounded-3xl border border-border bg-card p-6 shadow-card md:grid-cols-[1fr_auto] md:items-center">
          <div className="min-w-0">
            <h2 className="font-display text-2xl">{t("Vous avez déjà commandé?")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("Entrez votre code ou votre lien de suivi pour voir l'état de votre commande.")}
            </p>
          </div>
          <form
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const raw = value.trim();
              const m = raw.match(/\/track\/([A-Za-z0-9_-]{12,})/);
              const token = m ? m[1] : raw;
              if (!/^[A-Za-z0-9_-]{12,}$/.test(token)) {
                setError("Code de suivi introuvable ou invalide.");
                return;
              }
              setError(null);
              navigate({ to: "/track/$token", params: { token } });
            }}
          >
            <label className="min-w-0">
              <span className="sr-only">{t("Code ou lien de suivi")}</span>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={t("Code ou lien de suivi")}
                className="w-full rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">{t("Suivre")}</button>
            {error && (
              <p className="col-span-2 inline-flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5" /> {t(error)}
              </p>
            )}
          </form>
        </div>
      </Reveal>
    </section>
  );
}

/* --------------------------------- Guides ---------------------------------- */

const GUIDE_CARDS = [
  { t: "Quelle taille choisir?", to: "/guides/tailles-de-gateaux" },
  { t: "Combien de portions?", to: "/guides/tailles-de-gateaux" },
  { t: "Quel gâteau pour un anniversaire?", to: "/guides" },
  { t: "Gâteau au fromage ou traditionnel?", to: "/guides" },
  { t: "Transport et conservation", to: "/guides/conservation" },
  { t: "Allergies et ingrédients", to: "/guides/conservation" },
  { t: "Commander le jour même", to: "/guides/livraison-le-jour-meme" },
  { t: "Commander un gâteau personnalisé", to: "/guides/gateau-personnalise" },
] as const;

const PORTIONS = [
  { size: '6"', p: "environ 6 à 8 portions" },
  { size: '8"', p: "environ 10 à 12 portions" },
  { size: '10"', p: "environ 16 à 20 portions" },
];

export function KnowledgeGuides() {
  const t = useText();
  return (
    <section className="bg-secondary/40 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="font-display text-3xl">{t("Bien choisir votre gâteau")}</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {t("Des repères simples pour commander sereinement. Les portions sont approximatives.")}
          </p>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_CARDS.map((g, i) => (
            <Reveal key={g.t} delay={stagger(i)}>
              <Link
                to={g.to}
                className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <span className="text-sm font-medium">{t(g.t)}</span>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary transition group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {PORTIONS.map((p) => (
            <div key={p.size} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent font-display text-lg text-accent-foreground">
                {p.size}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{t(p.p)}</p>
                <p className="text-xs text-muted-foreground">{t("Estimation approximative")}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Link to="/guides" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            {t("Tous les guides")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Categories -------------------------------- */

export function CategoryRail({ categories, products }: {
  categories: Array<{ slug: string; name: string; blurb: string }>;
  products: CatalogProduct[];
}) {
  const t = useText();
  const visibleCategories = categories.filter((category) =>
    products.some((product) => product.categories.includes(category.slug)),
  );
  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl">{t("Parcourir par catégorie")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Catégories présentes dans le catalogue actif.")}</p>
          </div>
          <Link to="/cakes" className="text-sm font-medium text-primary hover:underline">{t("Tout le catalogue →")}</Link>
        </div>
      </Reveal>
      <div className="-mx-4 mt-6 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {visibleCategories.map((category, index) => {
          const categoryProducts = products.filter((product) => product.categories.includes(category.slug));
          const image = categoryProducts.find((product) => product.image)?.image;
          const sameDay = categoryProducts.some((product) => product.sameDay);
          return (
            <Reveal key={category.slug} delay={stagger(index, 45)} className="min-w-[74%] snap-start sm:min-w-0">
              <Link to="/cakes" search={{ category: category.slug }}
                className="group relative block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {image ? <img src={image} alt={category.name} loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    : <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">{t("Images non fournies")}</div>}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg">{category.name}</h3>
                    {sameDay && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">{t("Jour même")}</span>}
                  </div>
                  {category.blurb && <p className="mt-1 text-xs text-muted-foreground">{category.blurb}</p>}
                  <p className="mt-2 text-[11px] text-muted-foreground">{categoryProducts.length} {t("produits actifs")}</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------ Product rails ------------------------------- */

export function ProductRails({ products, categories }: {
  products: CatalogProduct[];
  categories: Array<{ slug: string; name: string; blurb: string }>;
}) {
  const t = useText();
  const rails: Array<{ title: string; items: CatalogProduct[]; search?: { category: string } }> = [];
  const sameDay = products.filter((product) => product.sameDay);
  if (sameDay.length) rails.push({ title: "Livraison aujourd'hui", items: sameDay.slice(0, 8) });
  for (const category of categories) {
    const items = products.filter((product) => product.categories.includes(category.slug));
    if (items.length >= 2) rails.push({ title: category.name, items: items.slice(0, 8), search: { category: category.slug } });
  }
  return (
    <div className="space-y-12 py-4">
      {rails.map((rail) => (
        <section key={rail.title} className="mx-auto max-w-7xl px-4">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl">{rail.title === "Livraison aujourd'hui" ? t(rail.title) : rail.title}</h2>
            <Link to="/cakes" search={rail.search ?? {}} className="shrink-0 text-sm font-medium text-primary hover:underline">{t("Voir tout →")}</Link>
          </div>
          <div className="-mx-4 mt-5 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-3 lg:grid-cols-4">
            {rail.items.map((product, index) => (
              <Reveal key={product.id} delay={stagger(index, 40)} className="min-w-[66%] snap-start sm:min-w-0">
                <CakeCard cake={product} />
              </Reveal>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------- Custom cake -------------------------------- */

export function CustomCake() {
  const t = useText();
  const occasions = ["Mariage", "Anniversaire", "Baptême", "Entreprise", "Baby shower", "Gâteaux thématiques"];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <Reveal>
        <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-accent to-secondary p-8 md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-3.5 w-3.5" /> {t("Gâteau personnalisé")}
              </p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl">{t("Vous l'imaginez. Nos pâtissiers le réalisent.")}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {occasions.map((o) => (
                  <span key={o} className="rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium">
                    {t(o)}
                  </span>
                ))}
              </div>
              <Link
                to="/devis"
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-95"
              >
                {t("Obtenir un devis")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ol className="grid gap-3">
              {["Décrivez votre idée", "Recevez une proposition", "Confirmez votre création"].map((s, i) => (
                <li key={s} className="flex items-center gap-3 rounded-2xl border border-border bg-card/90 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium">{t(s)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------- Vendor CTA --------------------------------- */

export function VendorSection() {
  const t = useText();
  const points = [
    "Recevez de nouvelles commandes",
    "Contrôlez votre disponibilité",
    "Définissez votre temps de préparation",
    "Gérez vos produits",
    "Utilisez la répartition de livraison",
    "Suivez vos commandes et vos versements",
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20">
      <Reveal>
        <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary to-[oklch(0.42_0.18_15)] px-6 py-12 text-primary-foreground md:px-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl">{t("Vous êtes pâtissier?")}</h2>
              <p className="mt-3 max-w-xl text-sm text-primary-foreground/85">
                {t("Rejoignez INNTIME et vendez vos créations près de chez vous. Vous gardez la main sur votre production, nous gérons la vitrine, les commandes et la répartition de livraison.")}
              </p>
              <Link
                to="/for-bakeries"
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:opacity-95"
              >
                {t("Devenir partenaire")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid gap-2 text-sm">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2 rounded-xl bg-background/10 px-3 py-2">
                  <Store className="h-4 w-4 shrink-0" /> {t(p)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------- Trust strip -------------------------------- */

export function TrustStrip() {
  const t = useText();
  const items = [
    { Icon: ShieldCheck, label: "Paiement sécurisé" },
    { Icon: Store, label: "Pâtisseries locales" },
    { Icon: Truck, label: "Suivi de commande" },
    { Icon: PackageCheck, label: "Livraison fragile" },
    { Icon: LifeBuoy, label: "Support client" },
  ];
  return (
    <section className="border-y border-border/60 bg-card/60">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-3 lg:grid-cols-5">
        {items.map(({ Icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-sm">
            <Icon className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">{t(label)}</span>
          </div>
        ))}
      </div>
      <p className="mx-auto max-w-7xl px-4 pb-5 text-xs text-muted-foreground">
        {t("Instructions de manipulation fragile transmises au livreur. Cueillette en succursale ou livraison, selon votre zone.")}
      </p>
    </section>
  );
}
