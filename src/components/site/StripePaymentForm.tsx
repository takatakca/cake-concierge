import { useText } from "@/components/site/StorefrontPreferences";
import { useEffect, useRef, useState } from "react";

type PaymentResult = {
  error?: { message?: string };
  paymentIntent?: { status: string };
};

type PaymentElement = {
  mount: (target: HTMLElement) => void;
  unmount: () => void;
};

type PaymentElements = {
  create: (type: "payment") => PaymentElement;
};

type StripeClient = {
  elements: (options: { clientSecret: string; appearance?: { theme: "stripe" } }) => PaymentElements;
  confirmPayment: (options: {
    elements: PaymentElements;
    confirmParams: { return_url: string };
    redirect: "if_required";
  }) => Promise<PaymentResult>;
};

type StripeConstructor = (key: string) => StripeClient | null;

declare global {
  interface Window {
    Stripe?: StripeConstructor;
  }
}

let loadingStripe: Promise<StripeConstructor> | null = null;

function loadStripe(): Promise<StripeConstructor> {
  if (typeof window === "undefined") return Promise.reject(new Error("Paiement disponible seulement dans le navigateur."));
  if (window.Stripe) return Promise.resolve(window.Stripe);
  if (loadingStripe) return loadingStripe;

  loadingStripe = new Promise<StripeConstructor>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.async = true;
    script.onload = () => window.Stripe
      ? resolve(window.Stripe)
      : reject(new Error("Le module de paiement ne s'est pas chargé."));
    script.onerror = () => reject(new Error("Impossible de charger le paiement sécurisé Stripe."));
    document.head.appendChild(script);
  }).catch((error) => {
    loadingStripe = null;
    throw error;
  });

  return loadingStripe;
}

export function StripePaymentForm({
  clientSecret,
  orderId,
  onSubmitted,
}: {
  clientSecret: string;
  orderId: string;
  onSubmitted: () => void;
}) {
  const t = useText();
  const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
  const mountRef = useRef<HTMLDivElement>(null);
  const stripeRef = useRef<StripeClient | null>(null);
  const elementsRef = useRef<PaymentElements | null>(null);
  const elementRef = useRef<PaymentElement | null>(null);
  const [ready, setReady] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!publishableKey || !clientSecret) return;
    let disposed = false;
    setReady(false);
    setError(null);

    void loadStripe()
      .then((factory) => {
        if (disposed || !mountRef.current) return;
        const stripe = factory(publishableKey);
        if (!stripe) throw new Error("Clé publique Stripe invalide.");
        const elements = stripe.elements({ clientSecret, appearance: { theme: "stripe" } });
        const payment = elements.create("payment");
        payment.mount(mountRef.current);
        stripeRef.current = stripe;
        elementsRef.current = elements;
        elementRef.current = payment;
        setReady(true);
      })
      .catch((e: unknown) => {
        if (!disposed) setError(e instanceof Error ? e.message : "Le paiement est temporairement indisponible.");
      });

    return () => {
      disposed = true;
      elementRef.current?.unmount();
      elementRef.current = null;
      elementsRef.current = null;
      stripeRef.current = null;
    };
  }, [clientSecret, publishableKey]);

  const pay = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripeRef.current || !elementsRef.current || paying) return;
    setPaying(true);
    setError(null);
    try {
      const result = await stripeRef.current.confirmPayment({
        elements: elementsRef.current,
        confirmParams: { return_url: new URL(`/orders/${orderId}`, window.location.origin).toString() },
        redirect: "if_required",
      });

      if (result.error) {
        setError(result.error.message ?? "Le paiement n'a pas pu être confirmé.");
      } else if (["succeeded", "processing", "requires_capture"].includes(result.paymentIntent?.status ?? "")) {
        // The signed Stripe webhook, not this browser response, authorizes fulfillment.
        onSubmitted();
      } else {
        setError("Paiement non finalisé. Vérifiez les informations et réessayez.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Le paiement a échoué.");
    } finally {
      setPaying(false);
    }
  };

  if (!publishableKey) {
    return (
      <p role="alert" className="mt-5 rounded-xl border border-border bg-muted p-4 text-sm">
        {t("Le paiement sécurisé n'est pas encore activé sur ce site. Votre commande reste en attente et aucun montant n'a été débité.")}
      </p>
    );
  }

  return (
    <form onSubmit={pay} className="mt-8 rounded-2xl border border-border bg-card p-5 text-left shadow-card">
      <h2 className="font-display text-xl">{t("Paiement sécurisé")}</h2>
      <p className="mt-2 mb-4 text-xs text-muted-foreground">
        {t("Paiement traité par Stripe. La préparation commence seulement après confirmation du paiement.")}
      </p>
      <div ref={mountRef} aria-label={t("Options de paiement sécurisées")} />
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={!ready || paying}
        className="mt-5 w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {paying ? t("Vérification du paiement…") : ready ? t("Payer maintenant") : t("Chargement du paiement…")}
      </button>
    </form>
  );
}
