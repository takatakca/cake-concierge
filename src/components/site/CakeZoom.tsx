import { useState } from "react";
import { PLACEHOLDER_IMAGE } from "@/data/mock";

type Props = {
  src: string;
  alt: string;
  className?: string;
};

/**
 * Simple, reliable product image.
 * - Shows the product photo when available.
 * - Falls back to a built-in placeholder on error or missing src.
 * - No zoom, pan, pinch, wheel, or HUD — kept intentionally minimal for
 *   stability across product, cart, and admin views.
 */
export function CakeZoom({ src, alt, className = "aspect-square" }: Props) {
  const [errored, setErrored] = useState(false);
  const finalSrc = !src || errored ? PLACEHOLDER_IMAGE : src;
  return (
    <div className={`relative w-full overflow-hidden rounded-3xl bg-muted shadow-card ${className}`}>
      <img
        src={finalSrc}
        alt={alt}
        loading="eager"
        draggable={false}
        onError={() => setErrored(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
