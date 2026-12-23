import { createFileRoute, Link } from "@tanstack/react-router";
import { useLanguage } from "@/components/site/StorefrontPreferences";
import { getPublicCatalog } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/pricing")({
  loader: async () => {
    const { products } = await getPublicCatalog();
    return products.filter((product) => product.variants.length > 0).map((product) => {
      const prices = product.variants.map((variant) => variant.price);
      return { name: product.name, slug: product.slug, bakery: product.bakery.name, min: Math.min(...prices), max: Math.max(...prices) };
    });
  },
  component: Pricing,
});

const copy = {
  fr: { title: "Prix des gâteaux", details: "Les prix affichés correspondent aux formats disponibles, avant options. Les frais, la livraison et les taxes sont confirmés à la caisse.", empty: "Aucun produit disponible pour le moment." },
  en: { title: "Cake prices", details: "Prices cover the available sizes before add-ons. Fees, delivery and taxes are confirmed at checkout.", empty: "No products are available right now." },
  es: { title: "Precios de los pasteles", details: "Los precios corresponden a los tamaños disponibles antes de añadir extras. Los cargos, la entrega y los impuestos se confirman al finalizar el pedido.", empty: "No hay productos disponibles por el momento." },
};

function Pricing() {
  const rows = Route.useLoaderData();
  const { language } = useLanguage();
  const t = copy[language];
  const currency = new Intl.NumberFormat(language + "-CA", { style: "currency", currency: "CAD" });
  return <article className="mx-auto max-w-2xl space-y-5 px-4 py-12">
    <h1 className="font-display text-4xl">{t.title}</h1><p>{t.details}</p>
    {rows.length === 0 ? <p>{t.empty}</p> : <ul className="divide-y">
      {rows.map((row) => <li key={row.slug} className="flex justify-between gap-3 py-3">
        <div><Link className="underline" to="/cakes/$slug" params={{ slug: row.slug }}>{row.name}</Link><p className="text-sm text-muted-foreground">{row.bakery}</p></div>
        <span>{currency.format(row.min)}{row.max !== row.min && " – " + currency.format(row.max)}</span>
      </li>)}
    </ul>}
  </article>;
}
