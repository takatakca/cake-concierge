import heroCake from "@/assets/hero-cake.jpg";
import chocolate from "@/assets/cake-chocolate.jpg";
import wedding from "@/assets/cake-wedding.jpg";
import birthday from "@/assets/cake-birthday.jpg";
import cheesecake from "@/assets/cake-cheesecake.jpg";
import cupcakes from "@/assets/cake-cupcakes.jpg";
import fruit from "@/assets/cake-fruit.jpg";
import vegan from "@/assets/cake-vegan.jpg";

export const HERO_IMAGE = heroCake;

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  image: string;
};

export const categories: Category[] = [
  { slug: "birthday", name: "Birthday", blurb: "Celebration cakes for every age", image: birthday },
  { slug: "wedding", name: "Wedding", blurb: "Tiered showstoppers", image: wedding },
  { slug: "custom", name: "Custom", blurb: "Designed for your moment", image: heroCake },
  { slug: "cupcakes", name: "Cupcakes", blurb: "Boxes of little joys", image: cupcakes },
  { slug: "cheesecakes", name: "Cheesecakes", blurb: "Rich and creamy classics", image: cheesecake },
  { slug: "chocolate", name: "Chocolate", blurb: "For the true cocoa lovers", image: chocolate },
  { slug: "fruit", name: "Fruit", blurb: "Fresh and seasonal", image: fruit },
  { slug: "vegan", name: "Vegan", blurb: "Plant-based, no compromise", image: vegan },
  { slug: "halal", name: "Halal", blurb: "Certified halal bakeries", image: birthday },
  { slug: "last-minute", name: "Last-minute", blurb: "Ready in under 2 hours", image: cupcakes },
];

export type Bakery = {
  slug: string;
  name: string;
  area: string;
  rating: number;
  reviews: number;
  prepMins: number;
  sameDay: boolean;
  cover: string;
  blurb: string;
};

export const bakeries: Bakery[] = [
  { slug: "sugar-bloom", name: "Sugar & Bloom", area: "Brooklyn, NY", rating: 4.9, reviews: 1284, prepMins: 90, sameDay: true, cover: heroCake, blurb: "Floral, romantic cakes baked fresh each morning." },
  { slug: "cocoa-house", name: "Cocoa House", area: "Manhattan, NY", rating: 4.8, reviews: 2031, prepMins: 60, sameDay: true, cover: chocolate, blurb: "Single-origin chocolate cakes and ganache classics." },
  { slug: "petal-tier", name: "Petal & Tier", area: "Queens, NY", rating: 5.0, reviews: 612, prepMins: 240, sameDay: false, cover: wedding, blurb: "Bespoke wedding tiers with hand-piped sugar flowers." },
  { slug: "sprinkle-club", name: "Sprinkle Club", area: "Hoboken, NJ", rating: 4.7, reviews: 945, prepMins: 45, sameDay: true, cover: birthday, blurb: "Playful birthday cakes ready in under an hour." },
  { slug: "cream-stone", name: "Cream & Stone", area: "Manhattan, NY", rating: 4.9, reviews: 1502, prepMins: 75, sameDay: true, cover: cheesecake, blurb: "Classic NY-style cheesecakes, baked daily." },
  { slug: "verde-bakehouse", name: "Verde Bakehouse", area: "Brooklyn, NY", rating: 4.8, reviews: 488, prepMins: 90, sameDay: true, cover: vegan, blurb: "Fully vegan, organic, and beautiful." },
];

export type Cake = {
  slug: string;
  name: string;
  bakerySlug: string;
  category: string;
  priceFrom: number;
  image: string;
  blurb: string;
  prepMins: number;
  sameDay: boolean;
  sizes: { label: string; serves: string; price: number }[];
  flavours: string[];
  fillings: string[];
  allergens: string[];
};

export const cakes: Cake[] = [
  {
    slug: "raspberry-rose-layer",
    name: "Raspberry Rose Layer",
    bakerySlug: "sugar-bloom",
    category: "birthday",
    priceFrom: 48,
    image: heroCake,
    blurb: "Pillow-soft sponge with rose buttercream, fresh raspberries, and edible blossoms.",
    prepMins: 90,
    sameDay: true,
    sizes: [
      { label: "6\"", serves: "6–8", price: 48 },
      { label: "8\"", serves: "10–12", price: 68 },
      { label: "10\"", serves: "16–20", price: 92 },
    ],
    flavours: ["Vanilla bean", "Pistachio", "Almond"],
    fillings: ["Rose buttercream", "Raspberry jam", "White chocolate ganache"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "midnight-ganache",
    name: "Midnight Ganache",
    bakerySlug: "cocoa-house",
    category: "chocolate",
    priceFrom: 42,
    image: chocolate,
    blurb: "Single-origin 70% chocolate cake with glossy ganache drip and cocoa nib crunch.",
    prepMins: 60,
    sameDay: true,
    sizes: [
      { label: "6\"", serves: "6–8", price: 42 },
      { label: "8\"", serves: "10–12", price: 62 },
    ],
    flavours: ["Dark chocolate", "Mocha", "Hazelnut"],
    fillings: ["Whipped ganache", "Salted caramel", "Espresso cream"],
    allergens: ["Wheat", "Dairy", "Eggs", "Soy"],
  },
  {
    slug: "ivory-blossom-tier",
    name: "Ivory Blossom Tier",
    bakerySlug: "petal-tier",
    category: "wedding",
    priceFrom: 280,
    image: wedding,
    blurb: "Three-tier vanilla cake with hand-piped sugar blossoms and pearl detailing.",
    prepMins: 1440,
    sameDay: false,
    sizes: [
      { label: "2-tier (serves 30)", serves: "30", price: 280 },
      { label: "3-tier (serves 60)", serves: "60", price: 460 },
      { label: "4-tier (serves 100)", serves: "100", price: 720 },
    ],
    flavours: ["Vanilla bean", "Lemon", "Earl Grey"],
    fillings: ["Vanilla buttercream", "Lemon curd", "Strawberry preserves"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "confetti-classic",
    name: "Confetti Classic",
    bakerySlug: "sprinkle-club",
    category: "birthday",
    priceFrom: 36,
    image: birthday,
    blurb: "Rainbow-sprinkled vanilla layers with fluffy buttercream and candles included.",
    prepMins: 45,
    sameDay: true,
    sizes: [
      { label: "6\"", serves: "6–8", price: 36 },
      { label: "8\"", serves: "10–12", price: 52 },
    ],
    flavours: ["Vanilla", "Funfetti", "Strawberry"],
    fillings: ["Vanilla buttercream", "Cream cheese", "Strawberry"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "ny-cheesecake-strawberry",
    name: "NY Cheesecake, Strawberry",
    bakerySlug: "cream-stone",
    category: "cheesecakes",
    priceFrom: 38,
    image: cheesecake,
    blurb: "Dense, creamy New York cheesecake topped with fresh strawberry compote.",
    prepMins: 75,
    sameDay: true,
    sizes: [
      { label: "7\"", serves: "8", price: 38 },
      { label: "9\"", serves: "12", price: 56 },
    ],
    flavours: ["Classic vanilla", "Lemon", "Biscoff"],
    fillings: ["Strawberry", "Blueberry", "Salted caramel"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "pastel-cupcake-dozen",
    name: "Pastel Cupcake Dozen",
    bakerySlug: "sprinkle-club",
    category: "cupcakes",
    priceFrom: 42,
    image: cupcakes,
    blurb: "A box of 12 cupcakes in mixed flavours with pastel buttercream swirls.",
    prepMins: 45,
    sameDay: true,
    sizes: [
      { label: "Box of 6", serves: "6", price: 24 },
      { label: "Box of 12", serves: "12", price: 42 },
      { label: "Box of 24", serves: "24", price: 78 },
    ],
    flavours: ["Vanilla", "Chocolate", "Red velvet", "Lemon"],
    fillings: ["Vanilla", "Chocolate", "Cream cheese"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "summer-fruit-tart",
    name: "Summer Fruit Tart",
    bakerySlug: "verde-bakehouse",
    category: "fruit",
    priceFrom: 34,
    image: fruit,
    blurb: "Buttery shortcrust with vanilla custard and a jewel-box of seasonal fruit.",
    prepMins: 90,
    sameDay: true,
    sizes: [
      { label: "8\"", serves: "8", price: 34 },
      { label: "10\"", serves: "12", price: 48 },
    ],
    flavours: ["Vanilla custard", "Almond cream"],
    fillings: ["Strawberry", "Kiwi", "Blueberry"],
    allergens: ["Wheat", "Dairy", "Eggs"],
  },
  {
    slug: "vegan-raspberry-truffle",
    name: "Vegan Raspberry Truffle",
    bakerySlug: "verde-bakehouse",
    category: "vegan",
    priceFrom: 46,
    image: vegan,
    blurb: "Fully plant-based: dark chocolate truffle layers, raspberry, pistachio crunch.",
    prepMins: 90,
    sameDay: true,
    sizes: [
      { label: "6\"", serves: "6–8", price: 46 },
      { label: "8\"", serves: "10–12", price: 66 },
    ],
    flavours: ["Dark chocolate", "Hazelnut", "Coffee"],
    fillings: ["Raspberry", "Coconut whip", "Date caramel"],
    allergens: ["Wheat", "Soy", "Tree nuts"],
  },
];

export const reviews = [
  { name: "Amelia R.", text: "Cake arrived in under two hours and looked exactly like the photo. Saved my mum's birthday!", rating: 5 },
  { name: "Jordan T.", text: "The Uber courier kept it perfectly upright. Tracked the whole way. Will use again.", rating: 5 },
  { name: "Priya K.", text: "Beautiful packaging, gorgeous cake, no fuss. The bakery messaged me back instantly.", rating: 5 },
];

export function getCake(slug: string) {
  return cakes.find((c) => c.slug === slug);
}
export function getBakery(slug: string) {
  return bakeries.find((b) => b.slug === slug);
}
export function cakesForBakery(slug: string) {
  return cakes.filter((c) => c.bakerySlug === slug);
}
export function cakesInCategory(slug: string) {
  return cakes.filter((c) => c.category === slug);
}
