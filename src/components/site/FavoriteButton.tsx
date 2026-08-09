import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { track } from "@/lib/analytics";

/** Favorite toggle. Works for guests (stored on the device). */
export function FavoriteButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(slug);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(slug);
        if (added) track("favorite_added", { slug });
      }}
      aria-pressed={active}
      aria-label={active ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
      className={
        "grid h-9 w-9 place-items-center rounded-full border border-border bg-background/85 backdrop-blur transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
        className
      }
    >
      <Heart className={"h-4 w-4 " + (active ? "fill-primary text-primary" : "text-muted-foreground")} />
    </button>
  );
}
