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

test("public FAQ, process, zones, about, guides and bakery listing pages are translated", () => {
  const samples = [
    ["Foire aux questions", "Frequently asked questions", "Preguntas frecuentes"],
    ["Comment fonctionne la livraison le jour même ?", "How does same-day delivery work?", "¿Cómo funciona la entrega el mismo día?"],
    ["Une fois votre commande payée et acceptée par la pâtisserie, nous demandons un devis Uber Direct en temps réel. Quand le gâteau est prêt, un livreur Uber est dépêché. Vous recevez un lien de suivi en direct.", "Once your order is paid and accepted by the bakery, we request a real-time Uber Direct quote. When the cake is ready, an Uber courier is dispatched. You receive a live tracking link.", "Una vez que la pastelería acepta tu pedido pagado, solicitamos una cotización en tiempo real de Uber Direct. Cuando el pastel está listo, se asigna un repartidor de Uber. Recibes un enlace de seguimiento en directo."],
    ["Combien coûte la livraison ?", "How much does delivery cost?", "¿Cuánto cuesta la entrega?"],
    ["Le tarif dépend de votre adresse et est calculé par Uber Direct au moment du paiement. Vous voyez le prix exact avant de confirmer.", "The fee depends on your address and is calculated by Uber Direct at checkout. You see the exact price before confirming.", "El precio depende de tu dirección y Uber Direct lo calcula al finalizar el pedido. Verás el importe exacto antes de confirmar."],
    ["Mon gâteau va-t-il arriver intact ?", "Will my cake arrive intact?", "¿Llegará mi pastel intacto?"],
    ["Oui. Tous nos gâteaux sont emballés dans des boîtes rigides. Le livreur reçoit la consigne explicite : « Gâteau fragile. Garder droit. Ne pas incliner. »", "Yes. All our cakes are packed in rigid boxes. The courier receives explicit handling instructions: “Fragile cake. Keep upright. Do not tilt.”", "Sí. Todos nuestros pasteles se empacan en cajas rígidas. El repartidor recibe instrucciones claras: «Pastel frágil. Mantener en posición vertical. No inclinar»."],
    ["Puis-je commander pour plus tard ?", "Can I schedule an order for later?", "¿Puedo programar un pedido para más tarde?"],
    ["Oui — sélectionnez une date et une heure de livraison à la caisse. Les commandes peuvent être passées jusqu'à 30 jours à l'avance.", "Yes — select a delivery date and time at checkout. Orders can be placed up to 30 days in advance.", "Sí: selecciona una fecha y hora de entrega al finalizar el pedido. Puedes hacer pedidos con hasta 30 días de antelación."],
    ["Puis-je personnaliser mon gâteau ?", "Can I customize my cake?", "¿Puedo personalizar mi pastel?"],
    ["Vous pouvez ajouter un message, des bougies, un topper et d'autres extras sur la page produit. Pour un gâteau entièrement sur mesure, utilisez la page Obtenir un devis.", "You can add a message, candles, a topper and other extras on the product page. For a fully custom cake, use the Get a quote page.", "Puedes añadir un mensaje, velas, un adorno y otros extras en la página del producto. Para un pastel totalmente personalizado, utiliza la página Solicitar presupuesto."],
    ["Quels sont vos modes de paiement ?", "What payment methods do you accept?", "¿Qué métodos de pago aceptan?"],
    ["Toutes les principales cartes de crédit via Stripe : Visa, Mastercard, American Express.", "All major credit cards through Stripe: Visa, Mastercard and American Express.", "Todas las principales tarjetas de crédito a través de Stripe: Visa, Mastercard y American Express."],
    ["Puis-je annuler ou modifier ma commande ?", "Can I cancel or change my order?", "¿Puedo cancelar o modificar mi pedido?"],
    ["Oui, tant que la pâtisserie n'a pas commencé à préparer votre commande. Contactez-nous rapidement.", "Yes, as long as the bakery has not started preparing your order. Contact us promptly.", "Sí, siempre que la pastelería no haya empezado a preparar tu pedido. Contáctanos cuanto antes."],
    ["Vos gâteaux contiennent-ils des allergènes ?", "Do your cakes contain allergens?", "¿Sus pasteles contienen alérgenos?"],
    ["Tous nos gâteaux sont préparés dans une cuisine qui manipule blé, produits laitiers, œufs et noix. Consultez la fiche produit pour les détails.", "All our cakes are prepared in a kitchen that handles wheat, dairy, eggs and nuts. Check the product listing for details.", "Todos nuestros pasteles se preparan en una cocina donde se manipulan trigo, lácteos, huevos y frutos secos. Consulta la ficha del producto para más detalles."],
    ["Comment INNTIME fonctionne", "How INNTIME works", "Cómo funciona INNTIME"],
    ["Nous vous connectons aux meilleures pâtisseries locales et envoyons un livreur Uber dès que votre gâteau est prêt.", "We connect you with local bakeries and dispatch an Uber courier as soon as your cake is ready.", "Te conectamos con pastelerías locales y enviamos un repartidor de Uber en cuanto tu pastel está listo."],
    ["Vous commandez un gâteau", "You order a cake", "Pides un pastel"],
    ["Choisissez parmi les pâtisseries locales, personnalisez format, saveur, garniture, message, et payez en ligne.", "Choose from local bakeries, customize the size, flavour, filling and message, then pay online.", "Elige entre las pastelerías locales, personaliza el tamaño, sabor, relleno y mensaje, y paga en línea."],
    ["La pâtisserie accepte", "The bakery accepts", "La pastelería acepta"],
    ["Votre pâtisserie confirme la commande et commence la préparation. Vous voyez les statuts en direct.", "Your bakery confirms the order and starts preparing it. You can see status updates live.", "La pastelería confirma el pedido y comienza a prepararlo. Puedes ver las actualizaciones en directo."],
    ["Devis de livraison", "Delivery quote", "Cotización de entrega"],
    ["Avant de payer, nous obtenons un devis Uber Direct en temps réel — vous voyez le coût exact et l'ETA.", "Before you pay, we obtain a real-time Uber Direct quote — you see the exact cost and ETA.", "Antes de pagar, obtenemos una cotización en tiempo real de Uber Direct: verás el costo exacto y la hora estimada."],
    ["Dispatch Uber Direct", "Uber Direct dispatch", "Asignación de Uber Direct"],
    ["Quand le gâteau est prêt, INNTIME réserve un livreur Uber, avec instructions de manipulation fragile.", "When the cake is ready, INNTIME dispatches an Uber courier with fragile-item handling instructions.", "Cuando el pastel está listo, INNTIME asigna un repartidor de Uber con instrucciones para manipular artículos frágiles."],
    ["Suivi en direct", "Live tracking", "Seguimiento en directo"],
    ["Suivez votre livreur en temps réel. Mises à jour par texto et courriel, preuve de livraison à l'arrivée.", "Track your courier in real time. Text and email updates, plus proof of delivery on arrival.", "Sigue al repartidor en tiempo real. Recibirás actualizaciones por SMS y correo electrónico, y una prueba de entrega al llegar."],
    ["Commander en ligne", "Order online", "Pedir en línea"],
    ["Zones de livraison", "Delivery areas", "Zonas de entrega"],
    ["Nous livrons partout dans le Grand Montréal. Le coût et le délai exacts sont calculés en temps réel par Uber Direct au moment du paiement.", "We deliver throughout Greater Montréal. The exact cost and delivery time are calculated in real time by Uber Direct at checkout.", "Entregamos en todo el Gran Montreal. Uber Direct calcula el costo y el plazo exactos en tiempo real al finalizar el pedido."],
    ["Vous ne voyez pas votre quartier ?", "Don't see your neighbourhood?", "¿No encuentras tu barrio?"],
    ["Contactez-nous", "Contact us", "Contáctanos"],
    ["nous étendons régulièrement nos zones.", "we regularly expand our service areas.", "ampliamos nuestras zonas de servicio con regularidad."],
    ["Nous connaître", "About us", "Sobre nosotros"],
    ["INNTIME est née d'une frustration simple : commander un gâteau de qualité à la dernière minute est anormalement compliqué. Les chaînes ont toutes le même goût, et les meilleures pâtisseries indépendantes ne livrent pas. Nous avons donc construit une marketplace qui les connecte à votre quartier — et un réseau de livraison qui transporte les gâteaux fragiles en sécurité.", "INNTIME was born from a simple frustration: ordering a quality cake at the last minute is unnecessarily complicated. Chain stores all taste the same, and the best independent bakeries do not deliver. So we built a marketplace that connects them with your neighbourhood — and a delivery network that transports delicate cakes safely.", "INNTIME nació de una frustración sencilla: pedir un pastel de calidad a última hora es innecesariamente complicado. Las cadenas ofrecen sabores parecidos y las mejores pastelerías independientes no hacen entregas. Por eso creamos un mercado que las conecta con tu barrio y una red de reparto que transporta pasteles delicados de forma segura."],
    ["Chaque livraison est dispatchée via Uber Direct, le service de coursiers qu'Uber a conçu pour les commerces. Cela donne à nos pâtissiers une flotte qu'ils n'auraient jamais les moyens d'avoir, et vous offre un suivi en direct du début à la fin.", "Every delivery is dispatched through Uber Direct, Uber's courier service for businesses. It gives our bakers access to a fleet they could not operate on their own and provides you with live tracking from start to finish.", "Cada entrega se coordina a través de Uber Direct, el servicio de repartidores de Uber para comercios. Así, nuestras pastelerías acceden a una flota que no podrían mantener por sí solas y tú puedes seguir el pedido en directo de principio a fin."],
    ["Nous sommes une petite équipe basée à Montréal, passionnée de pâtisserie.", "We are a small Montréal-based team passionate about baking.", "Somos un pequeño equipo de Montreal apasionado por la pastelería."],
    ["Bien choisir votre gâteau", "Choose the right cake", "Elige el pastel adecuado"],
    ["Des repères clairs pour choisir la bonne taille, commander à temps et conserver votre gâteau. Les portions indiquées sont approximatives.", "Clear guidance to help you choose the right size, order on time and store your cake. Serving counts are approximate.", "Consejos claros para elegir el tamaño adecuado, pedir a tiempo y conservar tu pastel. Las porciones indicadas son aproximadas."],
    ["6\", 8\" ou 10\" — portions approximatives et repères simples.", "6\", 8\" or 10\" — approximate servings and simple guidance.", "6, 8 o 10 pulgadas: porciones aproximadas y consejos sencillos."],
    ["Heures limites, préparation, cueillette et suivi du livreur.", "Cut-off times, preparation, pickup and courier tracking.", "Horarios límite, preparación, recogida y seguimiento del repartidor."],
    ["Comment décrire votre idée et obtenir une proposition.", "How to describe your idea and receive a proposal.", "Cómo describir tu idea y recibir una propuesta."],
    ["Réfrigération, température de service et manipulation fragile.", "Refrigeration, serving temperature and careful handling.", "Refrigeración, temperatura de servicio y manipulación cuidadosa."],
    ["Lire le guide", "Read the guide", "Leer la guía"],
    ["Succursales", "Bakeries", "Pastelerías"],
    ["Nos pâtissiers, près de chez vous.", "Our bakers, near you.", "Nuestras pastelerías, cerca de ti."],
    ["Commerces partenaires et informations publiés dans le catalogue.", "Partner bakeries and information published in the catalogue.", "Pastelerías asociadas e información publicada en el catálogo."],
    ["Photo non fournie par le commerce", "No photo provided by the bakery", "La pastelería no ha proporcionado una foto"],
    ["Adresse non publiée", "Address not listed", "Dirección no publicada"],
    ["Jour même", "Same day", "El mismo día"],
    ["préparation", "preparation", "preparación"],
    ["Aucun commerce partenaire actif n'est actuellement publié.", "No active partner bakeries are currently listed.", "Actualmente no hay pastelerías asociadas activas publicadas."]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});

test("all public guide article pages are translated in English and Spanish", () => {
  const samples = [
    ["Transport", "Transport", "Transporte"],
    ["Gardez la boîte à plat, jamais inclinée, et évitez le coffre en pleine chaleur. Les instructions de manipulation fragile sont transmises au livreur, mais un transport soigné reste la meilleure protection.", "Keep the box flat and level, and avoid leaving it in a hot car trunk. Fragile-item instructions are given to the courier, but careful handling remains the best protection.", "Mantén la caja plana y nivelada y evita dejarla en un maletero caliente. Se dan instrucciones de manipulación delicada al repartidor, pero el cuidado durante el transporte sigue siendo la mejor protección."],
    ["Réfrigération", "Refrigeration", "Refrigeración"],
    ["Les gâteaux à la crème et les cheesecakes se conservent au réfrigérateur, dans leur boîte, généralement 2 à 3 jours. Les viennoiseries se dégustent le jour même.", "Cream cakes and cheesecakes should be kept refrigerated in their box, generally for 2 to 3 days. Pastries are best enjoyed the same day.", "Los pasteles con crema y las tartas de queso deben conservarse refrigerados en su caja, generalmente durante 2 o 3 días. La bollería se disfruta mejor el mismo día."],
    ["Température de service", "Serving temperature", "Temperatura de servicio"],
    ["Sortez le gâteau 20 à 30 minutes avant de servir : les saveurs et la texture se révèlent mieux à température ambiante.", "Take the cake out 20 to 30 minutes before serving: flavours and texture are best at room temperature.", "Saca el pastel entre 20 y 30 minutos antes de servirlo: los sabores y la textura se aprecian mejor a temperatura ambiente."],
    ["Les allergènes connus sont indiqués sur chaque fiche produit. Les ateliers manipulent noix, œufs, lait, gluten et soja : une absence totale de traces ne peut être garantie.", "Known allergens are listed on each product page. Kitchens handle nuts, eggs, milk, gluten and soy, so the complete absence of traces cannot be guaranteed.", "Los alérgenos conocidos se indican en cada ficha de producto. En los obradores se manipulan frutos secos, huevos, leche, gluten y soja; no se puede garantizar la ausencia total de trazas."],
    ["Tous les guides", "All guides", "Todas las guías"],
    ["Commander un gâteau personnalisé", "Order a custom cake", "Pedir un pastel personalizado"],
    ["Mariage, anniversaire, baptême, baby shower ou événement d'entreprise : nos pâtissiers travaillent à partir de votre idée.", "Wedding, birthday, baptism, baby shower or corporate event: our bakers work from your idea.", "Boda, cumpleaños, bautizo, baby shower o evento empresarial: nuestros pasteleros trabajan a partir de tu idea."],
    ["1. Décrivez votre idée", "1. Describe your idea", "1. Describe tu idea"],
    ["Occasion, nombre de portions, saveurs, couleurs, inspiration visuelle et date souhaitée.", "Occasion, number of servings, flavours, colours, visual inspiration and preferred date.", "Ocasión, número de porciones, sabores, colores, inspiración visual y fecha deseada."],
    ["2. Recevez une proposition", "2. Receive a proposal", "2. Recibe una propuesta"],
    ["La pâtisserie revient avec une faisabilité, un prix et un délai.", "The bakery responds with feasibility, pricing and timing.", "La pastelería responde con la viabilidad, el precio y el plazo."],
    ["3. Confirmez votre création", "3. Confirm your design", "3. Confirma tu creación"],
    ["Vous validez la proposition finale avant la production.", "You approve the final proposal before production.", "Apruebas la propuesta final antes de la producción."],
    ["Prévoyez plus de délai qu'une commande standard : les créations sur mesure ne sont pas garanties le jour même.", "Allow more lead time than for a standard order: custom creations are not guaranteed for same-day delivery.", "Calcula más tiempo que para un pedido estándar: no se garantiza la entrega el mismo día de las creaciones personalizadas."],
    ["Obtenir un devis", "Get a quote", "Solicitar presupuesto"],
    ["Commander le jour même", "Order for same-day delivery", "Pedir con entrega el mismo día"],
    ["Les produits marqués « Jour même » sont préparés à partir du stock du jour de la pâtisserie.", "Products marked “Same day” are prepared from the bakery's stock for that day.", "Los productos marcados «Mismo día» se preparan con las existencias del día de la pastelería."],
    ["1. Vérifiez la disponibilité", "1. Check availability", "1. Comprueba la disponibilidad"],
    ["Entrez votre adresse ou votre code postal sur l'accueil pour valider votre zone.", "Enter your address or postal code on the home page to check your area.", "Introduce tu dirección o código postal en la página de inicio para comprobar tu zona."],
    ["2. Temps de préparation", "2. Preparation time", "2. Tiempo de preparación"],
    ["Chaque produit affiche son temps de préparation. La pâtisserie confirme la commande avant le départ.", "Each product displays its preparation time. The bakery confirms the order before it goes out for delivery.", "Cada producto muestra su tiempo de preparación. La pastelería confirma el pedido antes de que salga."],
    ["3. Départ du livreur", "3. Courier dispatch", "3. Salida del repartidor"],
    ["Quand la commande est prête, un livreur est demandé et la boîte part avec des instructions de manipulation fragile.", "When the order is ready, a courier is requested and the box goes out with fragile-item handling instructions.", "Cuando el pedido está listo, se solicita un repartidor y la caja sale con instrucciones para manipular artículos frágiles."],
    ["4. Suivi", "4. Tracking", "4. Seguimiento"],
    ["Vous recevez un lien de suivi pour voir le statut jusqu'à la livraison.", "You receive a tracking link to follow the status through delivery.", "Recibes un enlace de seguimiento para consultar el estado hasta la entrega."],
    ["La cueillette en succursale reste disponible si votre adresse n'est pas encore desservie.", "Store pickup remains available if your address is not yet in a delivery area.", "La recogida en tienda sigue disponible si tu dirección aún no está cubierta."],
    ["Commander", "Order", "Pedir"],
    ["Zones de livraison", "Delivery areas", "Zonas de entrega"],
    ["Quelle taille de gâteau choisir?", "Which cake size should I choose?", "¿Qué tamaño de pastel debería elegir?"],
    ["Les portions sont approximatives : elles varient selon la découpe, la hauteur du gâteau et le reste du repas.", "Serving counts are approximate: they vary with how the cake is cut, its height and the rest of the meal.", "Las porciones son aproximadas: varían según el corte, la altura del pastel y el resto de la comida."],
    ["Petit groupe, anniversaire intime, bureau.", "Small group, intimate birthday or office.", "Grupo pequeño, cumpleaños íntimo u oficina."],
    ["Anniversaire familial, souper entre amis.", "Family birthday or dinner with friends.", "Cumpleaños familiar o cena con amigos."],
    ["Grande fête, baptême, événement d'entreprise.", "Large celebration, baptism or corporate event.", "Gran celebración, bautizo o evento empresarial."],
    ["Nos repères", "Our guidelines", "Nuestras recomendaciones"],
    ["Comptez une portion par invité, plus deux ou trois de marge.", "Plan for one serving per guest, plus two or three extra.", "Calcula una porción por invitado y añade dos o tres más."],
    ["Si le gâteau est le seul dessert, montez d'un format.", "If the cake is the only dessert, choose the next size up.", "Si el pastel es el único postre, elige un tamaño más grande."],
    ["Pour un buffet avec plusieurs desserts, un format plus petit suffit souvent.", "For a buffet with several desserts, a smaller size is often enough.", "Para un bufé con varios postres, suele bastar un tamaño más pequeño."],
    ["Les cheesecakes se coupent en portions plus fines : un 10\" nourrit facilement un grand groupe.", "Cheesecakes are cut into thinner slices: a 10-inch cake can easily serve a large group.", "Las tartas de queso se cortan en porciones más finas: una de 10 pulgadas puede servir fácilmente a un grupo grande."],
    ["Ces estimations sont indicatives et ne constituent pas une garantie.", "These estimates are guidance only and are not a guarantee.", "Estas estimaciones son orientativas y no constituyen una garantía."],
    ["Voir les gâteaux", "View cakes", "Ver pasteles"]
  ] as const;
  for (const [french, english, spanish] of samples) {
    expect(translate("en", french)).toBe(english);
    expect(translate("es", french)).toBe(spanish);
  }
});
