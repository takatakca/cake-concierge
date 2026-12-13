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

test("homepage hero, search and need shortcuts are translated in English and Spanish", () => {
  const samples = [
    ["Vérification de la zone de livraison…", "Checking the delivery area…", "Verificando la zona de entrega…"],
    ["Ajoutez un code postal (ex. H1S 2P4) pour vérifier.", "Enter a postal code (e.g. H1S 2P4) to check.", "Introduce un código postal (p. ej., H1S 2P4) para comprobarlo."],
    ["Cette zone n'est pas encore desservie — la cueillette reste possible.", "This area is not served yet — pickup is still available.", "Esta zona aún no está cubierta; todavía puedes recoger el pedido."],
    ["Livraison le jour même généralement disponible. Estimation de test — les frais exacts sont calculés au paiement.", "Same-day delivery is generally available. Test estimate — exact fees are calculated at checkout.", "Por lo general, hay entrega el mismo día. Estimación de prueba; los gastos exactos se calculan al finalizar el pedido."],
    ["Pâtisseries locales · Grand Montréal", "Local bakeries · Greater Montréal", "Pastelerías locales · Gran Montreal"],
    ["Le bon gâteau.", "The right cake.", "El pastel adecuado."],
    ["Au bon moment.", "At the right time.", "En el momento justo."],
    ["Commandez auprès de pâtisseries locales, personnalisez votre gâteau et recevez-le le jour même.", "Order from local bakeries, customize your cake and receive it the same day.", "Pide a pastelerías locales, personaliza tu pastel y recíbelo el mismo día."],
    ["Adresse de livraison ou code postal", "Delivery address or postal code", "Dirección de entrega o código postal"],
    ["Adresse ou code postal", "Address or postal code", "Dirección o código postal"],
    ["Vérifier", "Check", "Comprobar"],
    ["Utiliser ma position", "Use my location", "Usar mi ubicación"],
    ["Commander maintenant", "Order now", "Pedir ahora"],
    ["Suivre ma commande", "Track my order", "Seguir mi pedido"],
    ["Pâtissière déposant des framboises fraîches sur un gâteau à étages", "Pastry chef adding fresh raspberries to a layered cake", "Pastelera colocando frambuesas frescas sobre un pastel de varios pisos"],
    ["Commande reçue", "Order received", "Pedido recibido"],
    ["Paiement confirmé", "Payment confirmed", "Pago confirmado"],
    ["Pâtisserie en préparation", "Bakery preparing the order", "Pastelería preparando el pedido"],
    ["Livreur assigné", "Courier assigned", "Repartidor asignado"],
    ["Livraison estimée", "Estimated delivery", "Entrega estimada"],
    ["dans 42 min", "in 42 min", "en 42 min"],
    ["Illustration du parcours de commande — aucune donnée client réelle.", "Illustration of the ordering journey — no real customer data.", "Ilustración del proceso de pedido; no se utilizan datos reales de clientes."],
    ["Qu'est-ce qui vous ferait plaisir?", "What would you enjoy?", "¿Qué te gustaría?"],
    ["Décrivez votre occasion, votre budget ou le nombre de personnes — nous cherchons dans le catalogue réel.", "Describe the occasion, your budget or the number of guests — we search the live catalogue.", "Describe la ocasión, tu presupuesto o el número de personas; buscamos en el catálogo real."],
    ["Pour 12 personnes", "For 12 people", "Para 12 personas"],
    ["Moins de 80 $", "Under $80", "Menos de 80 CAD"],
    ["Qu'est-ce qu'il vous faut?", "What do you need?", "¿Qué necesitas?"],
    ["Un clic applique le filtre correspondant dans le catalogue réel.", "One click applies the matching filter to the live catalogue.", "Con un clic se aplica el filtro correspondiente al catálogo real."],
    ["Il me le faut aujourd'hui", "I need it today", "Lo necesito hoy"],
    ["Un anniversaire", "A birthday", "Un cumpleaños"],
    ["Gâteaux de fête", "Celebration cakes", "Pasteles de fiesta"],
    ["Pour 6 à 8 personnes", "For 6–8 people", "Para 6–8 personas"],
    ["Format 8\"", "8-inch size", "Tamaño de 8 pulgadas"],
    ["Pour 10 à 12 personnes", "For 10–12 people", "Para 10–12 personas"],
    ["Format 10\"", "10-inch size", "Tamaño de 10 pulgadas"],
    ["Intense et classique", "Rich and classic", "Intenso y clásico"],
    ["Frais et léger", "Fresh and light", "Fresco y ligero"],
    ["Fromage & ricotta", "Cheese & ricotta", "Queso y ricotta"],
    ["Petit budget", "Budget-friendly", "Económico"],
    ["Moins de 60 $", "Under $60", "Menos de 60 CAD"],
    ["Devis en 24 h", "Quote within 24 hours", "Presupuesto en 24 horas"]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});
