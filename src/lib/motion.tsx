import { useEffect, useRef, useState } from "react";

/** Shared motion tokens — keep every animation on the same rhythm. */
export const MOTION = {
  fast: 180,
  base: 420,
  slow: 700,
  ease: "cubic-bezier(0.22, 1, 0.36, 1)",
  stagger: 70,
} as const;

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return reduced;
}

/** True while the element is on screen AND the tab is visible. Use it to pause loops. */
export function useActiveInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const sync = () => setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        sync();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return { ref, active };
}

type RevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** px translate on entry */
  y?: number;
};

/** Gentle in-view reveal. No layout shift: the element keeps its box, only opacity/transform change. */
export function Reveal({ children, delay = 0, className, y = 16 }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (reduced) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={className}
      style={
        reduced
          ? undefined
          : {
              opacity: shown ? 1 : 0,
              transform: shown ? "none" : `translate3d(0, ${y}px, 0)`,
              transition: `opacity ${MOTION.base}ms ${MOTION.ease} ${delay}ms, transform ${MOTION.base}ms ${MOTION.ease} ${delay}ms`,
              willChange: shown ? undefined : "opacity, transform",
            }
      }
    >
      {children}
    </div>
  );
}

/** Stagger helper for lists. */
export function stagger(index: number, step: number = MOTION.stagger) {
  return index * step;
}
