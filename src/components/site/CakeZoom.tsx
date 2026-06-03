import { useCallback, useEffect, useRef, useState } from "react";
import { X, ZoomIn, Plus, Minus, RotateCcw } from "lucide-react";

type Props = {
  src: string;
  alt: string;
  /** Aspect class for the inline trigger; defaults to square. */
  className?: string;
};

/**
 * Futuristic cake image viewer.
 *  - Click / tap inline image → opens an immersive full-screen zoom lightbox.
 *  - Desktop: wheel to zoom, drag to pan, +/- and arrow keys, Esc to close.
 *  - Touch: pinch to zoom, drag to pan.
 *  - Inline image: pointer-following parallax glow that hints at "zoomable".
 */
export function CakeZoom({ src, alt, className = "aspect-square" }: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, on: false });

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setGlow({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      on: true,
    });
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        onPointerMove={onMove}
        onPointerLeave={() => setGlow((g) => ({ ...g, on: false }))}
        aria-label={`Agrandir l'image de ${alt}`}
        className={`group relative w-full overflow-hidden rounded-3xl bg-muted shadow-card outline-none ring-primary/40 transition focus-visible:ring-2 ${className}`}
        style={{
          backgroundImage: glow.on
            ? `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, oklch(0.78 0.18 30 / 0.35), transparent 60%)`
            : undefined,
        }}
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          loading="eager"
          draggable={false}
        />
        {/* Futuristic ring + zoom badge */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10 transition group-hover:ring-white/30"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
        />
        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur transition group-hover:bg-black/75">
          <ZoomIn className="h-3.5 w-3.5" /> Zoom
        </span>
      </button>

      {open && (
        <ZoomLightbox
          src={src}
          alt={alt}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      )}
    </>
  );
}

/* ---------------- Lightbox ---------------- */

function ZoomLightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const dragging = useRef<{ x: number; y: number } | null>(null);
  const pinch = useRef<{ dist: number; scale: number } | null>(null);

  const clampScale = (s: number) => Math.min(5, Math.max(1, s));

  const reset = useCallback(() => {
    setScale(1);
    setTx(0);
    setTy(0);
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setScale((s) => {
      const ns = clampScale(s + delta);
      if (ns === 1) {
        setTx(0);
        setTy(0);
      }
      return ns;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "+" || e.key === "=") zoomBy(0.4);
      else if (e.key === "-" || e.key === "_") zoomBy(-0.4);
      else if (e.key === "0") reset();
      else if (e.key === "ArrowUp") setTy((y) => y + 40);
      else if (e.key === "ArrowDown") setTy((y) => y - 40);
      else if (e.key === "ArrowLeft") setTx((x) => x + 40);
      else if (e.key === "ArrowRight") setTx((x) => x - 40);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, zoomBy, reset]);

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    zoomBy(e.deltaY > 0 ? -0.25 : 0.25);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragging.current = { x: e.clientX - tx, y: e.clientY - ty };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current || scale <= 1) return;
    setTx(e.clientX - dragging.current.x);
    setTy(e.clientY - dragging.current.y);
  };
  const onPointerUp = () => {
    dragging.current = null;
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinch.current = { dist: Math.hypot(dx, dy), scale };
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinch.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const d = Math.hypot(dx, dy);
      setScale(clampScale(pinch.current.scale * (d / pinch.current.dist)));
    }
  };
  const onTouchEnd = () => {
    pinch.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vue zoom : ${alt}`}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      {/* Futuristic scan lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-40 opacity-50 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, oklch(0.78 0.18 30 / 0.35), transparent 70%)",
        }}
      />

      <div
        className="relative max-h-[92vh] max-w-[92vw] cursor-grab touch-none select-none active:cursor-grabbing"
        onClick={(e) => e.stopPropagation()}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="max-h-[92vh] max-w-[92vw] rounded-2xl shadow-2xl ring-1 ring-white/15 transition-transform duration-100 will-change-transform"
          style={{ transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})` }}
        />
      </div>

      {/* HUD */}
      <div
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2 py-1.5 text-white shadow-xl backdrop-blur"
        onClick={(e) => e.stopPropagation()}
      >
        <HudBtn onClick={() => zoomBy(-0.4)} label="Dézoomer"><Minus className="h-4 w-4" /></HudBtn>
        <span className="px-2 text-xs tabular-nums opacity-80">{Math.round(scale * 100)}%</span>
        <HudBtn onClick={() => zoomBy(0.4)} label="Zoomer"><Plus className="h-4 w-4" /></HudBtn>
        <span className="mx-1 h-4 w-px bg-white/20" />
        <HudBtn onClick={reset} label="Réinitialiser"><RotateCcw className="h-4 w-4" /></HudBtn>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer"
        className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white shadow-xl backdrop-blur transition hover:bg-black/80"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function HudBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10"
    >
      {children}
    </button>
  );
}
