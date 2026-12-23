import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useText } from "@/components/site/StorefrontPreferences";

const ZONES = [
  { city: "Montréal", areas: ["Centre-ville", "Plateau", "Rosemont", "Saint-Léonard", "Anjou", "Mercier", "Hochelaga", "Villeray"] },
  { city: "Laval", areas: ["Chomedey", "Vimont", "Sainte-Rose", "Pont-Viau"] },
  { city: "Rive-Nord", areas: ["Repentigny", "Terrebonne", "Mascouche"] },
  { city: "Rive-Sud", areas: ["Longueuil", "Brossard", "Saint-Hubert"] },
];

export const Route = createFileRoute("/zones")({
  head: () => ({
    meta: [
      { title: "Zones de livraison — INNTIME" },
      { name: "description", content: "Vérifiez si nous livrons chez vous : Montréal, Laval, Rive-Nord, Rive-Sud." },
      { property: "og:title", content: "Zones de livraison — INNTIME" },
      { property: "og:description", content: "Livraison le jour même dans le Grand Montréal." },
    ],
  }),
  component: () => { const t = useText(); return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="font-display text-4xl">{t("Zones de livraison")}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        {t("Nous livrons partout dans le Grand Montréal. Le coût et le délai exacts sont calculés en temps réel par Uber Direct au moment du paiement.")}
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {ZONES.map((z) => (
          <div key={z.city} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /><h2 className="font-display text-2xl">{z.city}</h2></div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {z.areas.map((a) => <li key={a} className="rounded-full bg-secondary px-3 py-1 text-xs">{a}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-accent/40 p-6">
        <p className="text-sm">{t("Vous ne voyez pas votre quartier ?")} <Link to="/contact" className="font-semibold text-primary underline">{t("Contactez-nous")}</Link>, {t("nous étendons régulièrement nos zones.")}</p>
      </div>
    </div>
  ); },
});
