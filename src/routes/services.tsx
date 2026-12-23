import { createFileRoute, Link } from "@tanstack/react-router";
import { useLanguage } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/services")({ component: Services });

const copy = {
  fr: { title: "Services", shop: "Commander un gâteau", shopBody: "Consultez les produits des pâtisseries partenaires et choisissez parmi les formats et les options proposés.", stores: "Trouver une pâtisserie", storesBody: "Consultez la fiche du commerce pour connaître les produits qu’il propose.", delivery: "Estimer la livraison", deliveryBody: "À la caisse, entrez votre adresse pour connaître les frais et les délais disponibles avant le paiement.", prices: "Consulter les prix" },
  en: { title: "Services", shop: "Order a cake", shopBody: "Browse partner bakeries’ products and choose from the sizes and options they offer.", stores: "Find a bakery", storesBody: "Open a bakery’s profile to see its products.", delivery: "Estimate delivery", deliveryBody: "Enter your address at checkout to see available delivery fees and times before paying.", prices: "View pricing" },
  es: { title: "Servicios", shop: "Pedir un pastel", shopBody: "Consulta los productos de las pastelerías y elige entre los tamaños y opciones disponibles.", stores: "Encontrar una pastelería", storesBody: "Abre la ficha de una pastelería para ver sus productos.", delivery: "Estimar la entrega", deliveryBody: "Introduce tu dirección al finalizar el pedido para ver los gastos y plazos disponibles antes de pagar.", prices: "Ver precios" },
};

function Services() {
  const { language } = useLanguage();
  const t = copy[language];
  return <article className="mx-auto max-w-2xl space-y-6 px-4 py-12">
    <h1 className="font-display text-4xl">{t.title}</h1>
    <section><h2 className="font-display text-2xl"><Link to="/cakes" className="underline">{t.shop}</Link></h2><p>{t.shopBody}</p></section>
    <section><h2 className="font-display text-2xl"><Link to="/bakeries" className="underline">{t.stores}</Link></h2><p>{t.storesBody}</p></section>
    <section><h2 className="font-display text-2xl">{t.delivery}</h2><p>{t.deliveryBody}</p></section>
    <Link to="/pricing" className="underline">{t.prices}</Link>
  </article>;
}
