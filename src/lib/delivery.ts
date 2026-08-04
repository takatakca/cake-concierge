// Client-safe delivery helpers: address validation, status labels, courier notes.
import { z } from "zod";

export const CAKE_COURIER_INSTRUCTIONS = [
  "Livraison de gâteau fragile.",
  "Garder la boîte droite en tout temps.",
  "Ne pas incliner.",
  "Manipuler avec soin.",
  "Ne rien déposer sur la boîte.",
].join("\n");

export const DELIVERY_STATUSES = [
  "quote_requested",
  "quote_received",
  "delivery_pending",
  "courier_requested",
  "courier_assigned",
  "courier_arriving",
  "picked_up",
  "in_transit",
  "delivered",
  "failed",
  "cancelled",
  "returned",
] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  quote_requested: "Estimation demandée",
  quote_received: "Estimation reçue",
  delivery_pending: "Livraison en attente",
  courier_requested: "Coursier demandé",
  courier_assigned: "Coursier assigné",
  courier_arriving: "Coursier en approche",
  picked_up: "Colis récupéré",
  in_transit: "En route",
  delivered: "Livré",
  failed: "Échec de livraison",
  cancelled: "Annulée",
  returned: "Retournée",
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending_payment: "En attente de paiement",
  payment_failed: "Paiement refusé",
  paid: "Payée",
  vendor_pending: "En attente du pâtissier",
  accepted: "Acceptée",
  preparing: "En préparation",
  ready_for_pickup: "Prête pour ramassage",
  courier_requested: "Coursier demandé",
  courier_assigned: "Coursier assigné",
  picked_up: "Récupérée",
  out_for_delivery: "En livraison",
  delivered: "Livrée",
  failed_delivery: "Échec de livraison",
  cancelled: "Annulée",
  refunded: "Remboursée",
};

export function deliveryStatusLabel(status?: string | null) {
  if (!status) return "—";
  return DELIVERY_STATUS_LABEL[status as DeliveryStatus] ?? status;
}

export function orderStatusLabel(status?: string | null) {
  if (!status) return "—";
  return ORDER_STATUS_LABEL[status] ?? status;
}

// Canada-first address model.
export const CA_PROVINCES = [
  { code: "QC", name: "Québec" },
  { code: "ON", name: "Ontario" },
  { code: "NB", name: "Nouveau-Brunswick" },
  { code: "NS", name: "Nouvelle-Écosse" },
  { code: "PE", name: "Île-du-Prince-Édouard" },
  { code: "NL", name: "Terre-Neuve-et-Labrador" },
  { code: "MB", name: "Manitoba" },
  { code: "SK", name: "Saskatchewan" },
  { code: "AB", name: "Alberta" },
  { code: "BC", name: "Colombie-Britannique" },
  { code: "YT", name: "Yukon" },
  { code: "NT", name: "Territoires du Nord-Ouest" },
  { code: "NU", name: "Nunavut" },
] as const;

const POSTAL_RE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i;

export function normalizePostalCode(raw: string) {
  const cleaned = raw.replace(/\s|-/g, "").toUpperCase();
  return cleaned.length === 6 ? `${cleaned.slice(0, 3)} ${cleaned.slice(3)}` : raw.trim().toUpperCase();
}

/** Canada-first E.164 formatter. Returns null when not a valid CA/US number. */
export function toE164Ca(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (raw.trim().startsWith("+") && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

export const AddressSchema = z.object({
  street: z.string().trim().min(3, "Adresse (rue et numéro) requise").max(200),
  unit: z.string().trim().max(40).nullable().optional(),
  city: z.string().trim().min(2, "Ville requise").max(100),
  province: z.string().trim().length(2, "Province requise (2 lettres)").toUpperCase(),
  postal_code: z
    .string()
    .trim()
    .refine((v) => POSTAL_RE.test(v), "Code postal canadien invalide (ex. H2X 1Y4)")
    .transform(normalizePostalCode),
  country: z.string().trim().default("CA").refine((v) => v.toUpperCase() === "CA", "Nous livrons uniquement au Canada pour l'instant"),
  phone: z
    .string()
    .trim()
    .refine((v) => toE164Ca(v) !== null, "Numéro de téléphone invalide (ex. 514 555 0123)")
    .transform((v) => toE164Ca(v) as string),
  notes: z.string().trim().max(500).nullable().optional(),
});

export type DeliveryAddress = z.infer<typeof AddressSchema>;

export function formatAddress(a: {
  street: string;
  unit?: string | null;
  city: string;
  province: string;
  postal_code: string;
  country?: string | null;
}) {
  const line1 = a.unit ? `${a.street}, app. ${a.unit}` : a.street;
  return `${line1}, ${a.city}, ${a.province} ${a.postal_code}, ${(a.country ?? "CA").toUpperCase()}`;
}

/** Validate raw address form values, returning French field errors. */
export function validateAddress(input: unknown) {
  const parsed = AddressSchema.safeParse(input);
  if (parsed.success) return { ok: true as const, value: parsed.data };
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false as const, errors };
}
