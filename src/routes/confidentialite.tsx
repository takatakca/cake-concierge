import { createFileRoute } from "@tanstack/react-router";
import { useLanguage } from "@/components/site/StorefrontPreferences";

export const Route = createFileRoute("/confidentialite")({
  component: PrivacyPage,
});

const policy = {
  fr: {
    title: "Confidentialité", data: "Renseignements utilisés",
    details: "La création d’un compte utilise votre nom et votre adresse courriel. Pour préparer et livrer une commande, la boutique utilise les articles choisis, vos coordonnées, l’adresse de livraison et les instructions que vous ajoutez. Le service de paiement traite les renseignements de carte dans son propre formulaire.",
    storage: "Sur votre appareil", storageDetails: "Le panier, la connexion et la langue choisie servent au fonctionnement de la boutique. Les statistiques d’utilisation et l’historique des produits consultés sont facultatifs. Vous pouvez les activer ou les effacer avec le réglage au bas de chaque page.",
    rights: "Vos droits", rightsDetails: "Vous pouvez demander l’accès à vos renseignements, leur rectification ou leur suppression, ou retirer un consentement. Indiquez le droit que vous souhaitez exercer. Évitez de transmettre des pièces d’identité ou des renseignements de carte par courriel.",
    officer: "Responsable de la protection des renseignements personnels", action: "Écrire au responsable", unavailable: "L’adresse de contact du responsable reste à publier.", subject: "Demande concernant mes renseignements personnels",
  },
  en: {
    title: "Privacy", data: "Information we use",
    details: "Creating an account uses your name and email address. To prepare and deliver an order, the store uses your selected items, contact details, delivery address and any instructions you provide. The payment provider processes card details in its own form.",
    storage: "On your device", storageDetails: "The cart, sign-in and language preference support the operation of the store. Usage statistics and recently viewed products are optional. You can enable or erase them using the control at the bottom of every page.",
    rights: "Your rights", rightsDetails: "You can request access, corrections or deletion, or withdraw consent. State which right you wish to exercise. Please avoid sending identity documents or payment card information by email.",
    officer: "Person responsible for personal information", action: "Email the privacy officer", unavailable: "The privacy officer’s contact address is awaiting publication.", subject: "Request about my personal information",
  },
  es: {
    title: "Privacidad", data: "Información que utilizamos",
    details: "Para crear una cuenta se utilizan tu nombre y correo electrónico. Para preparar y entregar un pedido, la tienda utiliza los artículos elegidos, tus datos de contacto, la dirección de entrega y las instrucciones que facilites. El proveedor de pagos procesa los datos de la tarjeta en su propio formulario.",
    storage: "En tu dispositivo", storageDetails: "El carrito, la sesión y el idioma elegido permiten que funcione la tienda. Las estadísticas de uso y el historial de productos vistos son opcionales. Puedes activarlos o borrarlos mediante el control al pie de cada página.",
    rights: "Tus derechos", rightsDetails: "Puedes solicitar acceso, rectificación o eliminación de datos, o retirar tu consentimiento. Indica qué derecho deseas ejercer. Evita enviar documentos de identidad o datos de tarjeta por correo electrónico.",
    officer: "Responsable de protección de datos personales", action: "Escribir al responsable", unavailable: "La dirección de contacto del responsable está pendiente de publicación.", subject: "Solicitud sobre mis datos personales",
  },
};

function PrivacyPage() {
  const { language } = useLanguage();
  const copy = policy[language];
  const address = String(import.meta.env.VITE_INNTIME_PRIVACY_EMAIL ?? "").trim();
  const email = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(address) ? address : null;
  return <article className="mx-auto max-w-2xl space-y-4 px-4 py-12">
    <h1 className="font-display text-4xl">{copy.title}</h1>
    <h2 className="font-display text-2xl">{copy.data}</h2><p>{copy.details}</p>
    <h2 className="font-display text-2xl">{copy.storage}</h2><p>{copy.storageDetails}</p>
    <h2 className="font-display text-2xl">{copy.rights}</h2><p>{copy.rightsDetails}</p>
    <p>{copy.officer} · Pierre Lévesque</p>
    {email ? <a className="underline" href={`mailto:${email}?subject=${encodeURIComponent(copy.subject)}`}>{copy.action} · {email}</a> : <p>{copy.unavailable}</p>}
  </article>;
}
