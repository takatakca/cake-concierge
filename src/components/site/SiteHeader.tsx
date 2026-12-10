import { LanguageSelector, useText } from "./StorefrontPreferences";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ShoppingBag,
  Menu,
  X,
  User,
  MapPin,
  Search,
  Truck,
  Home,
  Cake,
  Heart,

} from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { useAuth } from "@/hooks/use-auth";
import { usePrefersReducedMotion } from "@/lib/motion";
import { readDeliveryAddress } from "@/lib/delivery-address";

const nav = [
  { to: "/cakes", label: "Commander" },
  { to: "/bakeries", label: "Pâtisseries" },
  { to: "/how-it-works", label: "Comment ça marche" },
  { to: "/devis", label: "Gâteaux personnalisés" },
  { to: "/guides", label: "Guides" },
] as const;

type MegaLink = { label: string; hint?: string; to: string; search?: Record<string, string | number | boolean> };
type Mega = { id: string; label: string; to: string; columns: { title: string; links: MegaLink[] }[] };

const MEGA: Mega[] = [
  {
    id: "aujourdhui",
    label: "Aujourd'hui",
    to: "/cakes",
    columns: [
      {
        title: "Livraison le jour même",
        links: [
          { label: "Tout ce qui part aujourd'hui", to: "/cakes", search: { sameDay: true } },
          { label: "Chocolat", to: "/cakes", search: { sameDay: true, type: "chocolat" } },
          { label: "Fruits", to: "/cakes", search: { sameDay: true, type: "fruits" } },
          { label: "Cheesecakes", to: "/cakes", search: { sameDay: true, type: "fromage" } },
        ],
      },
      {
        title: "Par format",
        links: [
          { label: 'Gâteaux 6"', hint: "6 à 8 personnes", to: "/cakes", search: { category: "gateaux-6" } },
          { label: 'Gâteaux 8"', hint: "10 à 12 personnes", to: "/cakes", search: { category: "gateaux-8" } },
          { label: 'Gâteaux 10"', hint: "16 à 20 personnes", to: "/cakes", search: { category: "gateaux-10" } },
        ],
      },
    ],
  },
  {
    id: "occasions",
    label: "Occasions",
    to: "/cakes",
    columns: [
      {
        title: "Célébrations",
        links: [
          { label: "Anniversaire", to: "/cakes", search: { q: "anniversaire" } },
          { label: "Gâteaux des fêtes", to: "/cakes", search: { category: "gateaux-fetes" } },
          { label: "Fête des Mères", to: "/cakes", search: { category: "fete-meres" } },
          { label: "Fête des Pères", to: "/cakes", search: { category: "fete-peres" } },
        ],
      },
      {
        title: "Petits plaisirs",
        links: [
          { label: "Pâtisseries", to: "/cakes", search: { category: "patisseries" } },
          { label: "Viennoiseries", to: "/cakes", search: { category: "viennoiseries" } },
          { label: "Cupcakes", to: "/cakes", search: { category: "cupcakes" } },
          { label: "Biscuits & Biscotti", to: "/cakes", search: { category: "biscuits-biscotti" } },
        ],
      },
    ],
  },
  {
    id: "patisseries",
    label: "Pâtisseries",
    to: "/bakeries",
    columns: [
      {
        title: "Nos succursales",
        links: [
          { label: "Toutes les pâtisseries", to: "/bakeries" },
          { label: "Comment ça marche", to: "/how-it-works" },
          { label: "Zones de livraison", to: "/zones" },
        ],
      },
      {
        title: "Guides",
        links: [
          { label: "Tailles de gâteaux", to: "/guides/tailles-de-gateaux" },
          { label: "Livraison le jour même", to: "/guides/livraison-le-jour-meme" },
          { label: "Conservation", to: "/guides/conservation" },
        ],
      },
    ],
  },
];

const ANNOUNCEMENTS = [
  "Livraison de gâteaux le jour même dans le Grand Montréal",
  "Suivi du livreur en direct",
  "Gâteaux personnalisés sur mesure",
  "Cueillette en succursale disponible",
];

function AnnouncementBar() {
  const t = useText();
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") setI((v) => (v + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(id);
  }, [reduced]);
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center px-4">
        <p key={i} className="truncate text-center text-[12px] font-medium animate-fade-in" aria-live="polite">
          {t(reduced ? ANNOUNCEMENTS[0] : ANNOUNCEMENTS[i])}
        </p>
      </div>
    </div>
  );
}

/** Desktop navigation with hover/focus mega menus. Closes on Escape and blur. */
function MegaNav() {
  const t = useText();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <nav
      className="relative hidden items-center gap-5 lg:flex"
      onMouseLeave={() => setOpenId(null)}
      onKeyDown={(e) => { if (e.key === "Escape") setOpenId(null); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenId(null); }}
      aria-label={t("Navigation principale")}
    >
      {MEGA.map((m) => (
        <div key={m.id} onMouseEnter={() => setOpenId(m.id)}>
          <Link
            to={m.to}
            onFocus={() => setOpenId(m.id)}
            aria-expanded={openId === m.id}
            className="whitespace-nowrap rounded text-sm text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            activeProps={{ className: "text-foreground font-medium" }}
          >
            {t(m.label)}
          </Link>
          {openId === m.id && (
            <div className="absolute left-1/2 top-full z-50 w-[min(680px,90vw)] -translate-x-1/2 pt-4">
              <div className="grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-glow sm:grid-cols-2">
                {m.columns.map((col) => (
                  <div key={col.title}>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t(col.title)}</p>
                    <ul className="mt-3 space-y-1">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <Link
                            to={l.to}
                            search={l.search}
                            onClick={() => setOpenId(null)}
                            className="block rounded-lg px-2 py-2 text-sm transition hover:bg-muted"
                          >
                            {t(l.label)}
                            {l.hint && <span className="block text-xs text-muted-foreground">{t(l.hint)}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
      <Link
        to="/devis"
        className="whitespace-nowrap rounded text-sm text-muted-foreground transition hover:text-foreground"
        activeProps={{ className: "text-foreground font-medium" }}
      >
        {t("Gâteau personnalisé")}
      </Link>
      <Link
        to="/suivi"
        className="whitespace-nowrap rounded text-sm text-muted-foreground transition hover:text-foreground"
        activeProps={{ className: "text-foreground font-medium" }}
      >
        {t("Suivre")}
      </Link>
    </nav>
  );
}

export function SiteHeader() {
  const t = useText();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const { user } = useAuth();
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const overHero = pathname === "/";
  const count = lines.reduce((n, l) => n + l.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setAddress(readDeliveryAddress()?.label ?? null);
    const sync = () => setAddress(readDeliveryAddress()?.label ?? null);
    window.addEventListener("sucre:address", sync);
    return () => window.removeEventListener("sucre:address", sync);
  }, [pathname]);

  const solid = scrolled || !overHero || mobile;

  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <header
          className={
            "border-b transition-colors duration-300 " +
            (solid
              ? "border-border/60 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75"
              : "border-transparent bg-transparent")
          }
        >
          <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4">
            <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2" aria-label={t("INNTIME, accueil")}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">
                I
              </span>
              <span className="hidden font-display text-xl tracking-tight sm:inline">
                INNTIME<span className="text-primary">.</span>
              </span>
            </Link>

            <div className="flex min-w-0 items-center justify-center gap-2">
              <Link
                to="/cakes"
                className="hidden max-w-[220px] items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-2 text-xs text-muted-foreground transition hover:text-foreground xl:inline-flex"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="truncate">{address ?? t("Adresse de livraison")}</span>
              </Link>
              <MegaNav />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LanguageSelector />
              <Link
                to="/recherche"
                className="hidden rounded-full border border-border bg-card p-2 text-muted-foreground transition hover:text-foreground md:inline-flex"
                aria-label={t("Recherche intelligente")}
              >
                <Search className="h-4 w-4" />
              </Link>

              <Link
                to="/cakes"
                className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:inline-flex"
              >
                {t("Commander")}
              </Link>
              <Link
                to={user ? "/account" : "/login"}
                className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium sm:inline-flex"
                aria-label={user ? t("Mon compte") : t("Se connecter")}
              >
                <User className="h-4 w-4" />
                <span className="hidden md:inline">{user ? t("Compte") : t("Connexion")}</span>
              </Link>
              <button
                onClick={() => setOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium transition hover:shadow-card"
                aria-label={t("Ouvrir le panier") + (count ? " (" + count + ")" : "")}
              >
                <ShoppingBag className="h-4 w-4" />
                {count > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                    {count}
                  </span>
                )}
              </button>
              <button
                className="rounded-full border border-border bg-card p-2 lg:hidden"
                onClick={() => setMobile((v) => !v)}
                aria-expanded={mobile}
                aria-label="Menu"
              >
                {mobile ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobile && (
            <div className="border-t border-border/60 bg-background lg:hidden">
              <nav className="mx-auto flex max-w-7xl flex-col p-4">
                <Link to="/cakes" onClick={() => setMobile(false)} className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm hover:bg-muted">
                  <MapPin className="h-4 w-4 text-primary" /> {address ?? t("Choisir une adresse de livraison")}
                </Link>
                {nav.map((n) => (
                  <Link key={n.to} to={n.to} onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 text-sm hover:bg-muted">
                    {t(n.label)}
                  </Link>
                ))}
                <Link to="/zones" onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 text-sm hover:bg-muted">
                  {t("Zones de livraison")}
                </Link>
                <Link to="/faq" onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 text-sm hover:bg-muted">
                  FAQ
                </Link>
                <Link to="/contact" onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 text-sm hover:bg-muted">
                  {t("Contact")}
                </Link>
                <Link
                  to={user ? "/account" : "/login"}
                  onClick={() => setMobile(false)}
                  className="mt-2 rounded-lg bg-primary px-3 py-3 text-center text-sm font-semibold text-primary-foreground"
                >
                  {user ? t("Mon compte") : t("Connexion")}
                </Link>
              </nav>
            </div>
          )}
        </header>
      </div>

      {/* Mobile sticky bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
        aria-label={t("Navigation principale mobile")}
      >
        <div className="grid grid-cols-5 pr-12">
          {[
            { to: "/", label: "Accueil", Icon: Home },
            { to: "/recherche", label: "Recherche", Icon: Search },
            { to: "/cakes", label: "Commander", Icon: Cake },
            { to: "/favoris", label: "Favoris", Icon: Heart },
            { to: "/suivi", label: "Suivi", Icon: Truck },
          ].map(({ to, label, Icon }) => (

            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground"
              activeProps={{ className: "text-primary font-medium" }}
            >
              <Icon className="h-4 w-4" />
              {t(label)}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
