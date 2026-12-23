import { useText, OptionalStorageControl } from "./StorefrontPreferences";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Truck, Store } from "lucide-react";

const COLUMNS = [
  {
    title: "Commander",
    links: [
      { to: "/cakes", label: "Tous les produits" },
      { to: "/cakes", label: "Gâteaux", search: { category: "gateaux-8" } },
      { to: "/cakes", label: "Pâtisseries", search: { category: "patisseries" } },
      { to: "/cakes", label: "Cupcakes", search: { category: "cupcakes" } },
      { to: "/guides/livraison-le-jour-meme", label: "Livraison le jour même" },
    ],
  },
  {
    title: "Aide",
    links: [
      { to: "/how-it-works", label: "Comment ça marche" },
      { to: "/suivi", label: "Suivre une commande" },
      { to: "/faq", label: "FAQ" },
      { to: "/guides", label: "Guides" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Pâtisseries",
    links: [
      { to: "/for-bakeries", label: "Devenir partenaire" },
      { to: "/login", label: "Connexion partenaire" },
      { to: "/zones", label: "Zones de livraison" },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { to: "/about", label: "Nous connaître" },
      { to: "/services", label: "Services" },
      { to: "/pricing", label: "Prix" },
      { to: "/faq", label: "Conditions" },
      { to: "/confidentialite", label: "Confidentialité" },
      { to: "/faq", label: "Remboursements" },
      { to: "/faq", label: "Accessibilité" },
    ],
  },
] as const;

export function SiteFooter() {
  const t = useText();
  return (
    <footer className="mt-24 border-t border-border/60 bg-secondary/40 pb-20 sm:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-6">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">I</span>
            <span className="font-display text-xl">INNTIME<span className="text-primary">.</span></span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {t("La marketplace de gâteaux artisanaux du Grand Montréal — commandez auprès de pâtisseries locales, suivez votre livraison, ou passez en succursale.")}
          </p>
          <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
            <li className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> {t("Paiement sécurisé")}</li>
            <li className="flex items-center gap-2"><Truck className="h-3.5 w-3.5 text-primary" /> {t("Suivi de livraison")}</li>
            <li className="flex items-center gap-2"><Store className="h-3.5 w-3.5 text-primary" /> {t("Pâtisseries locales")}</li>
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold">{t(col.title)}</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={`${col.title}-${l.label}`}>
                  <Link
                    to={l.to}
                    search={(l as { search?: Record<string, string> }).search ?? {}}
                    className="hover:text-foreground"
                  >
                    {t(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <OptionalStorageControl />
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} INNTIME Marketplace</p>
          <p>{t("Livraison assurée par Uber Direct · Frais et délais confirmés au paiement")}</p>
        </div>
      </div>
    </footer>
  );
}
