import { Link } from "@tanstack/react-router";
import { ShoppingBag, Menu, X, User } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/store/cart";
import { useAuth } from "@/hooks/use-auth";

const nav = [
  { to: "/", label: "Accueil" },
  { to: "/cakes", label: "Commander" },
  { to: "/bakeries", label: "Succursales" },
  { to: "/devis", label: "Obtenir un devis" },
  { to: "/zones", label: "Zones de livraison" },
  { to: "/faq", label: "FAQ" },
] as const;

export function SiteHeader() {
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const { user } = useAuth();
  const [mobile, setMobile] = useState(false);
  const count = lines.reduce((n, l) => n + l.qty, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground font-display text-lg">S</span>
          <span className="font-display text-xl tracking-tight">Sucré<span className="text-primary">.</span></span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "text-foreground font-medium" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cakes"
            className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:inline-flex"
          >
            Commander en ligne
          </Link>
          <Link
            to={user ? "/account" : "/login"}
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium sm:inline-flex"
            aria-label={user ? "Mon compte" : "Se connecter"}
          >
            <User className="h-4 w-4" />
            <span className="hidden md:inline">{user ? "Compte" : "Connexion"}</span>
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium transition hover:shadow-card"
            aria-label="Ouvrir le panier"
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
            aria-label="Menu"
          >
            {mobile ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobile && (
        <div className="border-t border-border/60 bg-background lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col p-4">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setMobile(false)}
                className="rounded-lg px-3 py-3 text-sm hover:bg-muted"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobile(false)}
              className="rounded-lg px-3 py-3 text-sm hover:bg-muted"
            >
              Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
