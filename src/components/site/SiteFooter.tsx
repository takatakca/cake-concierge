import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground font-display text-lg">S</span>
            <span className="font-display text-xl">Sucré<span className="text-primary">.</span></span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            La marketplace de gâteaux artisanaux livrés le jour même par Uber Direct.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Boutique</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/cakes" className="hover:text-foreground">Commander en ligne</Link></li>
            <li><Link to="/bakeries" className="hover:text-foreground">Succursales</Link></li>
            <li><Link to="/devis" className="hover:text-foreground">Obtenir un devis</Link></li>
            <li><Link to="/zones" className="hover:text-foreground">Zones de livraison</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Entreprise</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">Nous connaître</Link></li>
            <li><Link to="/for-bakeries" className="hover:text-foreground">Pour les pâtisseries</Link></li>
            <li><Link to="/faq" className="hover:text-foreground">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Sucré Marketplace</p>
          <p>Livraison assurée par Uber Direct</p>
        </div>
      </div>
    </footer>
  );
}
