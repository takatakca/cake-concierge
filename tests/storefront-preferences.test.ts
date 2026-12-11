import { afterEach, expect, test } from "bun:test";
import { preferredLanguage, optionalStorageAllowed, setOptionalStorage } from "../src/lib/storefront-preferences";
import { readAnalyticsBuffer, track } from "../src/lib/analytics";
import { translate } from "../src/lib/storefront-copy";

const original = Object.getOwnPropertyDescriptor(globalThis, "window");
afterEach(() => {
  if (original) Object.defineProperty(globalThis, "window", original);
  else Reflect.deleteProperty(globalThis, "window");
});

test("saved language precedes the first supported browser language", () => {
  expect(preferredLanguage("es", ["en-CA"])).toBe("es");
  expect(preferredLanguage("zz", ["de", "en-CA"])).toBe("en");
  expect(preferredLanguage(null, ["de"])).toBe("fr");
});

test("tracking requires opt-in and withdrawal clears optional data only", () => {
  const items = new Map([["cart", "keep"]]);
  const events: string[] = [];
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    },
    dispatchEvent: (event: Event) => { events.push(event.type); return true; },
  } });
  track("product_viewed");
  expect(optionalStorageAllowed()).toBe(false);
  expect(events).toEqual([]);
  expect(items.has("sucre:analytics")).toBe(false);
  setOptionalStorage(true);
  track("product_viewed");
  expect(readAnalyticsBuffer()).toHaveLength(1);
  items.set("sucre:recent", "[]");
  setOptionalStorage(false);
  track("product_viewed");
  expect(items.has("sucre:analytics")).toBe(false);
  expect(items.has("sucre:recent")).toBe(false);
  expect(items.get("cart")).toBe("keep");
  expect(events.filter((name) => name === "sucre:analytics")).toHaveLength(1);
});


test("cart and custom quote copy is translated in English and Spanish", () => {
  const samples = [
    ["Mon panier", "My cart", "Mi carrito"],
    ["Commander en ligne", "Order online", "Pedir en línea"],
    ["Taxes, frais de service et livraison sont calculés par le serveur à la caisse; aucun montant estimatif n’est ajouté ici.", "Taxes, service fees and delivery are calculated by the server at checkout; no estimated amounts are added here.", "Los impuestos, cargos de servicio y entrega se calculan en el servidor al finalizar el pedido; aquí no se añaden importes estimados."],
    ["Courriel", "Email", "Correo electrónico"],
    ["Date de l'événement", "Event date", "Fecha del evento"],
    ["ex: 100 $", "e.g. CAD 100", "p. ej., 100 CAD"],
    ["Demande en ligne indisponible", "Online requests unavailable", "Solicitudes en línea no disponibles"],
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});
