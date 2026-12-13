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

test("homepage supporting sections and bakery list copy is translated in English and Spanish", () => {
  const samples = [
    ["Vous avez déjà commandé?", "Have you ordered before?", "¿Ya has hecho un pedido?"],
    ["Entrez votre code ou votre lien de suivi pour voir l'état de votre commande.", "Enter your code or tracking link to see your order status.", "Introduce tu código o enlace de seguimiento para ver el estado de tu pedido."],
    ["Code de suivi introuvable ou invalide.", "Tracking code not found or invalid.", "El código de seguimiento no existe o no es válido."],
    ["Code ou lien de suivi", "Tracking code or link", "Código o enlace de seguimiento"],
    ["Quelle taille choisir?", "Which size should I choose?", "¿Qué tamaño debería elegir?"],
    ["Combien de portions?", "How many servings?", "¿Cuántas porciones?"],
    ["Quel gâteau pour un anniversaire?", "Which cake for a birthday?", "¿Qué pastel elegir para un cumpleaños?"],
    ["Gâteau au fromage ou traditionnel?", "Cheesecake or traditional cake?", "¿Pastel de queso o tradicional?"],
    ["Transport et conservation", "Transport and storage", "Transporte y conservación"],
    ["Allergies et ingrédients", "Allergies and ingredients", "Alergias e ingredientes"],
    ["Commander le jour même", "Order for same-day delivery", "Pedir con entrega el mismo día"],
    ["Commander un gâteau personnalisé", "Order a custom cake", "Pedir un pastel personalizado"],
    ["environ 6 à 8 portions", "about 6–8 servings", "aprox. 6–8 porciones"],
    ["environ 10 à 12 portions", "about 10–12 servings", "aprox. 10–12 porciones"],
    ["environ 16 à 20 portions", "about 16–20 servings", "aprox. 16–20 porciones"],
    ["Bien choisir votre gâteau", "Choose the right cake", "Elige el pastel adecuado"],
    ["Des repères simples pour commander sereinement. Les portions sont approximatives.", "Simple guidance to help you order with confidence. Serving counts are approximate.", "Consejos sencillos para pedir con tranquilidad. Las porciones son aproximadas."],
    ["Estimation approximative", "Approximate estimate", "Estimación aproximada"],
    ["Tous les guides", "All guides", "Todas las guías"],
    ["Parcourir par catégorie", "Browse by category", "Explorar por categoría"],
    ["Catégories présentes dans le catalogue actif.", "Categories currently in the active catalogue.", "Categorías incluidas en el catálogo activo."],
    ["Tout le catalogue →", "View the full catalogue →", "Ver todo el catálogo →"],
    ["Images non fournies", "No images provided", "No se proporcionaron imágenes"],
    ["Jour même", "Same day", "Mismo día"],
    ["produits actifs", "active products", "productos activos"],
    ["Livraison aujourd'hui", "Delivery today", "Entrega hoy"],
    ["Voir tout →", "View all →", "Ver todo →"],
    ["Mariage", "Wedding", "Boda"],
    ["Baptême", "Baptism", "Bautizo"],
    ["Baby shower", "Baby shower", "Fiesta de bienvenida del bebé"],
    ["Gâteaux thématiques", "Themed cakes", "Pasteles temáticos"],
    ["Vous l'imaginez. Nos pâtissiers le réalisent.", "You imagine it. Our bakers make it.", "Tú lo imaginas. Nuestros pasteleros lo hacen realidad."],
    ["Décrivez votre idée", "Describe your idea", "Describe tu idea"],
    ["Recevez une proposition", "Receive a proposal", "Recibe una propuesta"],
    ["Confirmez votre création", "Confirm your creation", "Confirma tu creación"],
    ["Vous êtes pâtissier?", "Are you a baker?", "¿Tienes una pastelería?"],
    ["Rejoignez INNTIME et vendez vos créations près de chez vous. Vous gardez la main sur votre production, nous gérons la vitrine, les commandes et la répartition de livraison.", "Join INNTIME and sell your creations nearby. You stay in control of production while we manage your storefront, orders and delivery dispatch.", "Únete a INNTIME y vende tus creaciones cerca de ti. Tú controlas la producción y nosotros gestionamos la tienda, los pedidos y la coordinación de entregas."],
    ["Recevez de nouvelles commandes", "Receive new orders", "Recibe nuevos pedidos"],
    ["Contrôlez votre disponibilité", "Manage your availability", "Controla tu disponibilidad"],
    ["Définissez votre temps de préparation", "Set your preparation time", "Define tu tiempo de preparación"],
    ["Gérez vos produits", "Manage your products", "Gestiona tus productos"],
    ["Utilisez la répartition de livraison", "Use delivery dispatch", "Utiliza la coordinación de entregas"],
    ["Suivez vos commandes et vos versements", "Track your orders and payouts", "Haz seguimiento de tus pedidos y pagos"],
    ["Suivi de commande", "Order tracking", "Seguimiento del pedido"],
    ["Livraison fragile", "Careful handling for fragile items", "Entrega con manipulación cuidadosa"],
    ["Support client", "Customer support", "Atención al cliente"],
    ["Instructions de manipulation fragile transmises au livreur. Cueillette en succursale ou livraison, selon votre zone.", "Fragile-item handling instructions are shared with the courier. Choose pickup or delivery, depending on your area.", "Las instrucciones de manipulación de artículos frágiles se comunican al repartidor. Elige recogida o entrega según tu zona."],
    ["Toutes", "All", "Todas"],
    ["Photo non fournie", "No photo provided", "No se proporcionó ninguna foto"],
    ["Adresse non publiée", "Address not listed", "Dirección no publicada"],
    ["préparation", "prep", "preparación"],
    ["Aucun commerce partenaire actif n'est publié.", "No active partner bakeries are listed.", "No hay pastelerías asociadas activas publicadas."]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});

test("catalogue browse and filter controls are translated in English and Spanish", () => {
  const samples = [
    ["Produits actuellement publiés par nos commerces partenaires.", "Products currently published by our partner bakeries.", "Productos publicados actualmente por nuestras pastelerías asociadas."],
    ["Rechercher un gâteau, une saveur, une catégorie…", "Search for a cake, flavour or category…", "Busca un pastel, un sabor o una categoría…"],
    ["Rechercher un produit", "Search products", "Buscar productos"],
    ["Effacer la recherche", "Clear search", "Borrar búsqueda"],
    ["Filtres", "Filters", "Filtros"],
    ["Fermer les filtres", "Close filters", "Cerrar filtros"],
    ["Tout", "All", "Todo"],
    ["produit", "product", "producto"],
    ["produits", "products", "productos"],
    ["Aucun produit actif et disponible ne correspond à cette recherche.", "No active, available products match this search.", "Ningún producto activo y disponible coincide con esta búsqueda."],
    ["Voir", "View", "Ver"],
    ["Format", "Size", "Tamaño"],
    ["Type", "Type", "Tipo"],
    ["Fruits", "Fruit", "Frutas"],
    ["Prix max", "Max price", "Precio máx."],
    ["Prix maximum", "Maximum price", "Precio máximo"],
    ["Livraison le jour même", "Same-day delivery", "Entrega el mismo día"],
    ["Effacer les filtres", "Clear filters", "Borrar filtros"],
    ["Commander", "Order", "Pedir"],
    ["Tous les produits", "All products", "Todos los productos"]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});

test("need shortcut captions are translated and preserve their filter labels", () => {
  const samples = [
    ["Du chocolat", "Chocolate", "Chocolate"],
    ["Des fruits", "Fruit", "Frutas"]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});

test("bakery, tracking and footer copy is localized in English and Spanish", () => {
  const samples = [
    ["Un cheesecake", "A cheesecake", "Una tarta de queso"],
    ["Pâtisseries locales", "Local bakeries", "Pastelerías locales"],
    ["FAQ", "FAQ", "Preguntas frecuentes"],
    ["La marketplace de gâteaux artisanaux du Grand Montréal — commandez auprès de pâtisseries locales, suivez votre livraison, ou passez en succursale.", "The artisanal cake marketplace for Greater Montréal — order from local bakeries, track your delivery or pick up in store.", "El mercado de pasteles artesanales del Gran Montreal: pide a pastelerías locales, sigue tu entrega o recoge en tienda."],
    ["Suivi de livraison", "Delivery tracking", "Seguimiento de la entrega"],
    ["Livraison assurée par Uber Direct · Frais et délais confirmés au paiement", "Delivery powered by Uber Direct · Fees and timing confirmed at checkout", "Entrega a cargo de Uber Direct · Gastos y plazos confirmados al finalizar el pedido"]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});
