import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useFavorites } from "@/lib/favorites";
import { track } from "@/lib/analytics";

/** Authenticated favorites are persisted in PostgreSQL; guests keep a local list until sign-in. */
export function FavoriteButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { isFavorite, toggle } = useFavorites();
  const [saving, setSaving] = useState(false);
  const active = isFavorite(slug);

  return (
    <button type="button" disabled={saving}
      onClick={async (event) => {
        event.preventDefault();
        event.stopPropagation();
        setSaving(true);
        try {
          const added = await toggle(slug);
          if (added) track("favorite_added", { slug });
        } catch {
          toast.error("Impossible d'enregistrer ce favori. Réessayez.");
        } finally {
          setSaving(false);
        }
      }}
      aria-pressed={active}
      aria-label={active ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
      className={"grid h-9 w-9 place-items-center rounded-full border border-border bg-background/85 backdrop-blur transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 " + className}>
      <Heart className={"h-4 w-4 " + (active ? "fill-primary text-primary" : "text-muted-foreground")} />
    </button>
  );
}
