import { createFileRoute } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

const FAQS = [
  ["Comment fonctionne la livraison le jour même ?", "Une fois votre commande payée et acceptée par la pâtisserie, nous demandons un devis Uber Direct en temps réel. Quand le gâteau est prêt, un livreur Uber est dépêché. Vous recevez un lien de suivi en direct."],
  ["Combien coûte la livraison ?", "Le tarif dépend de votre adresse et est calculé par Uber Direct au moment du paiement. Vous voyez le prix exact avant de confirmer."],
  ["Mon gâteau va-t-il arriver intact ?", "Oui. Tous nos gâteaux sont emballés dans des boîtes rigides. Le livreur reçoit la consigne explicite : « Gâteau fragile. Garder droit. Ne pas incliner. »"],
  ["Puis-je commander pour plus tard ?", "Oui — sélectionnez une date et une heure de livraison à la caisse. Les commandes peuvent être passées jusqu'à 30 jours à l'avance."],
  ["Puis-je personnaliser mon gâteau ?", "Vous pouvez ajouter un message, des bougies, un topper et d'autres extras sur la page produit. Pour un gâteau entièrement sur mesure, utilisez la page Obtenir un devis."],
  ["Quels sont vos modes de paiement ?", "Toutes les principales cartes de crédit via Stripe : Visa, Mastercard, American Express."],
  ["Puis-je annuler ou modifier ma commande ?", "Oui, tant que la pâtisserie n'a pas commencé à préparer votre commande. Contactez-nous rapidement."],
  ["Vos gâteaux contiennent-ils des allergènes ?", "Tous nos gâteaux sont préparés dans une cuisine qui manipule blé, produits laitiers, œufs et noix. Consultez la fiche produit pour les détails."],
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — INNTIME" },
      { name: "description", content: "Réponses aux questions fréquentes : livraison, paiement, personnalisation, allergènes." },
      { property: "og:title", content: "FAQ — INNTIME" },
      { property: "og:description", content: "Tout ce que vous devez savoir avant de commander." },
    ],
  }),
  component: () => { const t = useText(); return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Foire aux questions")}</h1>
      <div className="mt-8 space-y-3">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group rounded-2xl border border-border bg-card p-5 shadow-card">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">
              <span className="flex items-center justify-between gap-3">
                {t(q)}
                <span className="text-primary transition group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{t(a)}</p>
          </details>
        ))}
      </div>
    </div>
  ); },
});
