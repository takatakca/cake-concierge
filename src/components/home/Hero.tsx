import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MapPin, LocateFixed, Search, Truck, ArrowRight, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import heroHands from "@/assets/hero-hands-cake.jpg";
import { checkZone, saveDeliveryAddress } from "@/lib/delivery-address";
import { MOTION, usePrefersReducedMotion, useActiveInView } from "@/lib/motion";
import { useText } from "@/components/site/StorefrontPreferences";

type Status =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "incomplete" }
  | { kind: "available" }
  | { kind: "unavailable" };

const OPS = [
  { t: "Commande reçue", d: "Paiement confirmé", tone: "bg-accent text-accent-foreground" },
  { t: "Pâtisserie en préparation", d: "INNTIME", tone: "bg-secondary text-secondary-foreground" },
  { t: "Livreur assigné", d: "Uber Direct", tone: "bg-card" },
  { t: "Livraison estimée", d: "dans 42 min", tone: "bg-card" },
];

export function Hero() {
  const t = useText();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const reduced = usePrefersReducedMotion();
  const { ref, active } = useActiveInView<HTMLDivElement>();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced || !active) return;
    const id = setInterval(() => setStep((s) => (s + 1) % OPS.length), 2200);
    return () => clearInterval(id);
  }, [reduced, active]);

  const runCheck = (input: string) => {
    setStatus({ kind: "checking" });
    window.setTimeout(() => {
      const res = checkZone(input);
      if (res.state === "incomplete") return setStatus({ kind: "incomplete" });
      if (res.state === "unavailable") return setStatus({ kind: "unavailable" });
      saveDeliveryAddress({ label: input.trim(), postal: res.prefix, city: "Grand Montréal" });
      setStatus({ kind: "available" });
    }, 350);
  };

  const message = useMemo(() => {
    switch (status.kind) {
      case "checking":
        return { icon: <Truck className="h-4 w-4" />, text: "Vérification de la zone de livraison…", tone: "text-muted-foreground" };
      case "incomplete":
        return { icon: <AlertCircle className="h-4 w-4" />, text: "Ajoutez un code postal (ex. H1S 2P4) pour vérifier.", tone: "text-muted-foreground" };
      case "unavailable":
        return { icon: <AlertCircle className="h-4 w-4" />, text: "Cette zone n'est pas encore desservie — la cueillette reste possible.", tone: "text-muted-foreground" };
      case "available":
        return {
          icon: <CheckCircle2 className="h-4 w-4 text-primary" />,
          text: "Livraison le jour même généralement disponible. Estimation de test — les frais exacts sont calculés au paiement.",
          tone: "text-foreground",
        };
      default:
        return null;
    }
  }, [status]);

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-accent/50 to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-10 md:grid-cols-2 md:items-center md:gap-10 md:py-20">
        <div className="flex min-w-0 flex-col justify-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
            <Sparkles className="h-3 w-3 text-primary" />
            {t("Pâtisseries locales · Grand Montréal")}
          </span>
          <h1 className="mt-4 font-display text-[2.1rem] leading-[1.05] sm:text-5xl md:text-6xl">
            {t("Le bon gâteau.")}
            <br />
            <span className="italic text-primary">{t("Au bon moment.")}</span>
          </h1>
          <p className="mt-5 max-w-md text-base text-muted-foreground">
            {t("Commandez auprès de pâtisseries locales, personnalisez votre gâteau et recevez-le le jour même.")}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCheck(value);
            }}
            className="mt-7 w-full max-w-lg rounded-3xl border border-border bg-card p-2 shadow-card"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <label className="flex min-w-0 items-center gap-2 px-3">
                <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="sr-only">{t("Adresse de livraison ou code postal")}</span>
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={t("Adresse ou code postal")}
                  autoComplete="street-address"
                  className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
              <button className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                <Search className="h-4 w-4" /> <span className="hidden sm:inline">{t("Vérifier")}</span>
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-1">
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) return setStatus({ kind: "incomplete" });
                  setStatus({ kind: "checking" });
                  navigator.geolocation.getCurrentPosition(
                    () => setStatus({ kind: "incomplete" }),
                    () => setStatus({ kind: "incomplete" }),
                  );
                }}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <LocateFixed className="h-3.5 w-3.5" /> {t("Utiliser ma position")}
              </button>
              {message && (
                <p className={`inline-flex items-center gap-1.5 text-xs ${message.tone}`} aria-live="polite">
                  {message.icon} {t(message.text)}
                </p>
              )}
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              to="/recherche"
              search={{ q: "" }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 active:scale-[0.99]"
            >
              <Search className="h-4 w-4" /> {t("Trouver un gâteau")}
            </Link>
            <Link
              to="/cakes"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-card"
            >
              {t("Commander maintenant")} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/suivi" className="inline-flex min-h-11 items-center gap-1.5 px-2 py-3 text-sm font-medium text-primary underline-offset-4 hover:underline">
              <Truck className="h-4 w-4" /> {t("Suivre ma commande")}
            </Link>
          </div>
        </div>

        <div ref={ref} className="relative min-w-0">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-accent/60 blur-2xl" />
          <img
            src={heroHands}
            alt={t("Pâtissière déposant des framboises fraîches sur un gâteau à étages")}
            width={1280}
            height={1536}
            fetchPriority="high"
            className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-glow"
          />

          <div className="pointer-events-none absolute inset-0">
            {OPS.map((o, i) => {
              const activeCard = reduced || step === i;
              const pos = [
                "left-2 top-4 sm:-left-6",
                "right-2 top-1/4 sm:-right-6",
                "left-2 bottom-24 sm:-left-8",
                "right-2 bottom-4 sm:-right-4",
              ][i];
              return (
                <div
                  key={o.t}
                  className={`absolute ${pos} max-w-[62%] rounded-2xl border border-border bg-card/95 px-3 py-2 shadow-soft backdrop-blur`}
                  style={
                    reduced
                      ? undefined
                      : {
                          opacity: activeCard ? 1 : 0.55,
                          transform: activeCard ? "translateY(-2px) scale(1)" : "scale(0.97)",
                          transition: `all ${MOTION.base}ms ${MOTION.ease}`,
                        }
                  }
                >
                  <p className="text-[11px] font-semibold">{t(o.t)}</p>
                  <p className="text-[11px] text-muted-foreground">{t(o.d)}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">{t("Illustration du parcours de commande — aucune donnée client réelle.")}</p>
        </div>
      </div>
    </section>
  );
}
