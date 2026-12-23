import { createFileRoute } from "@tanstack/react-router";
import { useText } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Nous connaître — INNTIME" },
      { name: "description", content: "INNTIME est une marketplace de gâteaux artisanaux livrés le jour même dans le Grand Montréal." },
      { property: "og:title", content: "Nous connaître — INNTIME" },
      { property: "og:description", content: "Connecter les meilleures pâtisseries locales à votre porte — le jour même." },
    ],
  }),
  component: () => { const t = useText(); return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Nous connaître")}</h1>
      <p className="mt-4 text-muted-foreground">
        {t("INNTIME est née d'une frustration simple : commander un gâteau de qualité à la dernière minute est anormalement compliqué. Les chaînes ont toutes le même goût, et les meilleures pâtisseries indépendantes ne livrent pas. Nous avons donc construit une marketplace qui les connecte à votre quartier — et un réseau de livraison qui transporte les gâteaux fragiles en sécurité.")}
      </p>
      <p className="mt-4 text-muted-foreground">
        {t("Chaque livraison est dispatchée via Uber Direct, le service de coursiers qu'Uber a conçu pour les commerces. Cela donne à nos pâtissiers une flotte qu'ils n'auraient jamais les moyens d'avoir, et vous offre un suivi en direct du début à la fin.")}
      </p>
      <p className="mt-4 text-muted-foreground">
        {t("Nous sommes une petite équipe basée à Montréal, passionnée de pâtisserie.")}
      </p>
    </div>
  ); },
});
