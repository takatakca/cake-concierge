import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, MapPin, ArrowRight, Truck, Sparkles, ShieldCheck, Clock, Star } from "lucide-react";
import { HERO_IMAGE, bakeries, cakes, categories, reviews } from "@/data/mock";
import { CakeCard } from "@/components/site/CakeCard";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sucré — Livraison de gâteaux le jour même" },
      { name: "description", content: "Commandez gâteaux, pâtisseries et desserts frais auprès de pâtisseries locales. Livraison le jour même par Uber Direct." },
      { property: "og:title", content: "Sucré — Livraison de gâteaux le jour même" },
      { property: "og:description", content: "Gâteaux artisanaux à votre porte le jour même." },
    ],
  }),
  component: Index,
});

const featuredCategories = ["gateaux-6", "gateaux-8", "gateaux-10", "gateaux-fromage", "patisseries", "cupcakes", "pizza-froide", "viennoiseries"];

function Index() {
  const [address, setAddress] = useState("");
  const navigate = Route.useNavigate();
  const featuredCats = categories.filter((c) => featuredCategories.includes(c.slug));
  const popular = cakes.filter((c) => c.image).slice(0, 8);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 md:grid-cols-2 md:gap-8 md:py-20">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
              <Sparkles className="h-3 w-3 text-primary" />
              Livré par Uber Direct
            </span>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
              Livraison de gâteaux<br />
              <span className="text-primary italic">le jour même.</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-muted-foreground">
              Commandez des gâteaux, pâtisseries et desserts frais auprès des meilleures pâtisseries près de chez vous — souvent livrés en moins de 2 heures.
            </p>

            <form
              onSubmit={(e) => { e.preventDefault(); navigate({ to: "/cakes" }); }}
              className="mt-7 flex w-full max-w-lg items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-card"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Entrer votre adresse de livraison"
                  className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <button className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                <Search className="h-4 w-4" /> Rechercher
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Livraison en moins de 2 h</span>
              <span className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Suivi du livreur en direct</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Emballage protégé</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-accent/60 blur-2xl" />
            <img
              src={HERO_IMAGE}
              alt="Gâteau aux fruits rouges sur présentoir"
              width={1600}
              height={1200}
              className="aspect-[5/6] w-full rounded-[2rem] object-cover shadow-glow"
            />
            <div className="absolute -bottom-6 left-6 hidden rounded-2xl border border-border bg-card/95 p-3 shadow-soft backdrop-blur md:flex md:items-center md:gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><Truck className="h-5 w-5" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Livraison en cours</p>
                <p className="text-sm font-semibold">1 h 42 min</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl">Parcourir par catégorie</h2>
            <p className="mt-1 text-sm text-muted-foreground">Du dernier moment aux grandes occasions.</p>
          </div>
          <Link to="/cakes" className="hidden text-sm font-medium text-primary hover:underline sm:inline">Tous les gâteaux →</Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {featuredCats.map((c) => (
            <Link
              key={c.slug}
              to="/cakes"
              search={{ category: c.slug }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <div className="aspect-square overflow-hidden">
                <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cocoa/80 to-transparent p-3">
                <p className="font-display text-base text-white">{c.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">Populaires cette semaine</h2>
          <Link to="/cakes" className="hidden text-sm font-medium text-primary hover:underline sm:inline">Voir tout →</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {popular.map((c) => <CakeCard key={c.slug} cake={c} />)}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl">Comment ça marche</h2>
            <p className="mt-2 text-sm text-muted-foreground">Commander un gâteau ne devrait jamais être compliqué.</p>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              { n: "01", t: "Choisissez votre gâteau", d: "Parcourez les pâtisseries locales et choisissez ce qui correspond à votre moment." },
              { n: "02", t: "Personnalisez", d: "Format, saveur, garniture, message, bougies, options diététiques." },
              { n: "03", t: "Payez en ligne", d: "Paiement sécurisé par Stripe. Vous voyez le coût exact de la livraison." },
              { n: "04", t: "Livraison Uber Direct", d: "Suivi en direct et preuve de livraison, jusqu'à votre porte." },
            ].map((s) => (
              <li key={s.n} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <p className="font-display text-3xl text-primary">{s.n}</p>
                <p className="mt-3 font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Custom cake CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-accent to-secondary p-8 md:p-12">
          <div className="grid gap-6 md:grid-cols-[2fr_1fr] md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Gâteau personnalisé</p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl">Besoin d'un gâteau sur mesure ?</h2>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                Anniversaires, mariages, baptêmes, événements d'entreprise — obtenez un devis personnalisé en quelques minutes.
              </p>
            </div>
            <Link
              to="/devis"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-95"
            >
              Obtenir un devis <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bakeries */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">Nos succursales</h2>
          <Link to="/bakeries" className="hidden text-sm font-medium text-primary hover:underline sm:inline">Toutes →</Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {bakeries.map((b) => (
            <Link
              key={b.slug}
              to="/bakeries/$slug"
              params={{ slug: b.slug }}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:shadow-soft"
            >
              <div className="aspect-[3/2] overflow-hidden">
                <img src={b.cover} alt={b.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl">{b.name}</h3>
                  <span className="inline-flex items-center gap-1 text-sm"><Star className="h-3.5 w-3.5 fill-primary text-primary" />{b.rating}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{b.area}</p>
                <p className="mt-3 text-sm text-muted-foreground">{b.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-display text-3xl">Apprécié par nos clients</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex gap-0.5 text-primary">
                {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed">« {r.text} »</blockquote>
              <figcaption className="mt-3 text-xs font-medium text-muted-foreground">— {r.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary to-[oklch(0.42_0.18_15)] px-6 py-12 text-primary-foreground md:px-12 md:py-16">
          <div className="grid gap-6 md:grid-cols-[2fr_1fr] md:items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl">Vous êtes une pâtisserie ?</h2>
              <p className="mt-3 max-w-xl text-sm text-primary-foreground/85">
                Vendez vos gâteaux sur Sucré et rejoignez des milliers de clients dans votre ville. Nous gérons les commandes, les paiements et la livraison Uber Direct.
              </p>
            </div>
            <Link
              to="/for-bakeries"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:opacity-95"
            >
              Devenir partenaire <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
