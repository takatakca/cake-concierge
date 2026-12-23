import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** When the image is a representative stock photo, not the actual product photo. */
  representative?: boolean;
};

/**
 * Simple, reliable product image. Shows the product photo when available
 * and falls back to a placeholder on error or missing src. When the image
 * is a representative stock photo (no real product photo yet), a small
 * badge is shown so customers and ops can tell.
 */
export function CakeZoom({ src, alt, className = "aspect-square", representative }: Props) {
  const [errored, setErrored] = useState(false);
  const finalSrc = !src || errored ? null : src;
  return (
    <div className={`relative w-full overflow-hidden rounded-3xl bg-muted shadow-card ${className}`}>
      {finalSrc ? <img src={finalSrc} alt={alt} loading="eager" draggable={false} onError={() => setErrored(true)} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center p-6 text-center text-xs text-muted-foreground">Photo non fournie par le commerce</div> }
      {representative && (
        <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-foreground shadow-sm">
          Photo représentative
        </span>
      )}
    </div>
  );
}
