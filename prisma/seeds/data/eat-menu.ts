import type {
  SeedVariantDefinition,
  SeedCategoryDefinition,
  SeedMenuItem,
  ProductVariantSeed,
} from "./production-menu";

const half_full = (h: number, f: number): ProductVariantSeed[] => [
  { variantName: "Half", price: h, skuSuffix: "HF" },
  { variantName: "Full", price: f, skuSuffix: "FL" },
];

const pcs5_10 = (p5: number, p10: number): ProductVariantSeed[] => [
  { variantName: "5 Pcs", price: p5, skuSuffix: "5P" },
  { variantName: "10 Pcs", price: p10, skuSuffix: "10P" },
];

const single = (price: number): ProductVariantSeed[] => [
  { variantName: "Default", price, skuSuffix: "DEF" },
];

const smlfPizza = (
  s: number,
  m: number,
  l: number,
  f: number,
): ProductVariantSeed[] => [
  { variantName: "Small", price: s, skuSuffix: "SM" },
  { variantName: "Medium", price: m, skuSuffix: "MD" },
  { variantName: "Large", price: l, skuSuffix: "LG" },
  { variantName: "Family", price: f, skuSuffix: "FM" },
];

const mlfPizza = (
  m: number,
  l: number,
  f: number,
): ProductVariantSeed[] => [
  { variantName: "Medium", price: m, skuSuffix: "MD" },
  { variantName: "Large", price: l, skuSuffix: "LG" },
  { variantName: "Family", price: f, skuSuffix: "FM" },
];

export const eatVariantDefinitions: SeedVariantDefinition[] = [
  { name: "Default", sortOrder: 0 },
  { name: "Small", sortOrder: 1 },
  { name: "Medium", sortOrder: 2 },
  { name: "Large", sortOrder: 3 },
  { name: "Family", sortOrder: 4 },
  { name: "Half", sortOrder: 5 },
  { name: "Full", sortOrder: 6 },
  { name: "5 Pcs", sortOrder: 7 },
  { name: "10 Pcs", sortOrder: 8 },
  { name: "Regular", sortOrder: 9 },
];

export const eatCategoryDefinitions: SeedCategoryDefinition[] = [
  { name: "Burger", slug: "burger", sortOrder: 1 },
  { name: "Shawarma", slug: "shawarma", sortOrder: 2 },
  { name: "Roll", slug: "roll", sortOrder: 3 },
  { name: "Pasta & Platter", slug: "pasta-platter", sortOrder: 4 },
  { name: "Sandwich", slug: "sandwich", sortOrder: 5 },
  { name: "Snacks", slug: "snacks", sortOrder: 6 },
  { name: "Cream Chaat", slug: "cream-chaat", sortOrder: 7 },
  { name: "Shakes", slug: "shakes", sortOrder: 8 },
  { name: "Pizza", slug: "pizza", sortOrder: 9 },
];

export const eatMenuItems: SeedMenuItem[] = [
  // ─── Burger ───
  {
    name: "Shami Anda Burger",
    slug: "shami-anda-burger",
    description: null,
    categorySlug: "burger",
    variants: single(150),
  },
  {
    name: "Double Anda Burger",
    slug: "double-anda-burger",
    description: null,
    categorySlug: "burger",
    variants: single(180),
  },
  {
    name: "Pizza Burger",
    slug: "pizza-burger",
    description: null,
    categorySlug: "burger",
    variants: single(450),
  },
  {
    name: "Chicken Patty Burger",
    slug: "chicken-patty-burger",
    description: null,
    categorySlug: "burger",
    variants: single(230),
  },
  {
    name: "Special Chicken Patty Burger",
    slug: "special-chicken-patty-burger",
    description: null,
    categorySlug: "burger",
    variants: single(250),
  },
  {
    name: "Chicken Cheeseburger",
    slug: "chicken-cheeseburger",
    description: null,
    categorySlug: "burger",
    variants: single(320),
  },
  {
    name: "Double Patty Burger",
    slug: "double-patty-burger",
    description: null,
    categorySlug: "burger",
    variants: single(350),
  },
  {
    name: "Zinger Burger",
    slug: "zinger-burger",
    description: null,
    categorySlug: "burger",
    variants: single(280),
  },
  {
    name: "Zinger Cheeseburger",
    slug: "zinger-cheeseburger",
    description: null,
    categorySlug: "burger",
    variants: single(350),
  },
  {
    name: "Tower Burger",
    slug: "tower-burger",
    description: null,
    categorySlug: "burger",
    variants: single(450),
  },

  // ─── Shawarma ───
  {
    name: "Chicken Shawarma",
    slug: "chicken-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(200),
  },
  {
    name: "Chicken Cheese Shawarma",
    slug: "chicken-cheese-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(250),
  },
  {
    name: "Chicken Special Shawarma",
    slug: "chicken-special-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(250),
  },
  {
    name: "Zinger Shawarma",
    slug: "zinger-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(300),
  },
  {
    name: "Zinger Cheese Shawarma",
    slug: "zinger-cheese-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(350),
  },
  {
    name: "Gigantic Shawarma",
    slug: "gigantic-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(370),
  },
  {
    name: "Barbeque Shawarma",
    slug: "barbeque-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(300),
  },
  {
    name: "Kebab Shawarma",
    slug: "kebab-shawarma",
    description: null,
    categorySlug: "shawarma",
    variants: single(250),
  },

  // ─── Roll ───
  {
    name: "Chicken Paratha Roll",
    slug: "chicken-paratha-roll",
    description: null,
    categorySlug: "roll",
    variants: single(250),
  },
  {
    name: "Seekh Kebab Paratha Roll",
    slug: "seekh-kebab-paratha-roll",
    description: null,
    categorySlug: "roll",
    variants: single(230),
  },
  {
    name: "Chicken Cheese Paratha Roll",
    slug: "chicken-cheese-paratha-roll",
    description: null,
    categorySlug: "roll",
    variants: single(270),
  },
  {
    name: "Zinger Paratha Roll",
    slug: "zinger-paratha-roll",
    description: null,
    categorySlug: "roll",
    variants: single(320),
  },
  {
    name: "Zinger Cheese Paratha Roll",
    slug: "zinger-cheese-paratha-roll",
    description: null,
    categorySlug: "roll",
    variants: single(350),
  },
  {
    name: "Barbeque Wrap",
    slug: "barbeque-wrap",
    description: null,
    categorySlug: "roll",
    variants: single(400),
  },

  // ─── Pasta & Platter ───
  {
    name: "Kimi Chicken Pasta",
    slug: "kimi-chicken-pasta",
    description: null,
    categorySlug: "pasta-platter",
    variants: half_full(280, 500),
  },
  {
    name: "Red Sauce Pasta",
    slug: "red-sauce-pasta",
    description: null,
    categorySlug: "pasta-platter",
    variants: half_full(280, 450),
  },
  {
    name: "Crunchy Chicken Pasta",
    slug: "crunchy-chicken-pasta",
    description: null,
    categorySlug: "pasta-platter",
    variants: half_full(350, 500),
  },
  {
    name: "Chicken Platter",
    slug: "chicken-platter",
    description: null,
    categorySlug: "pasta-platter",
    variants: single(380),
  },
  {
    name: "Chicken Cheese Platter",
    slug: "chicken-cheese-platter",
    description: null,
    categorySlug: "pasta-platter",
    variants: single(500),
  },
  {
    name: "Zinger Platter",
    slug: "zinger-platter",
    description: null,
    categorySlug: "pasta-platter",
    variants: single(450),
  },

  // ─── Sandwich ───
  {
    name: "Chicken Sandwich",
    slug: "chicken-sandwich",
    description: null,
    categorySlug: "sandwich",
    variants: single(230),
  },
  {
    name: "Chicken Cheese Sandwich",
    slug: "chicken-cheese-sandwich",
    description: null,
    categorySlug: "sandwich",
    variants: single(300),
  },
  {
    name: "Chicken Zinger Sandwich",
    slug: "chicken-zinger-sandwich",
    description: null,
    categorySlug: "sandwich",
    variants: single(300),
  },
  {
    name: "Club Sandwich",
    slug: "club-sandwich",
    description: null,
    categorySlug: "sandwich",
    variants: single(280),
  },
  {
    name: "Chicken Chowmein",
    slug: "chicken-chowmein",
    description: null,
    categorySlug: "sandwich",
    variants: single(480),
  },

  // ─── Snacks ───
  {
    name: "Regular Fries",
    slug: "regular-fries",
    description: null,
    categorySlug: "snacks",
    variants: single(150),
  },
  {
    name: "Large Fries",
    slug: "large-fries",
    description: null,
    categorySlug: "snacks",
    variants: single(250),
  },
  {
    name: "Nuggets",
    slug: "nuggets",
    description: null,
    categorySlug: "snacks",
    variants: pcs5_10(250, 500),
  },
  {
    name: "Hot Wings",
    slug: "hot-wings",
    description: null,
    categorySlug: "snacks",
    variants: pcs5_10(250, 500),
  },
  {
    name: "Chicken Hot Shot",
    slug: "chicken-hot-shot",
    description: "10 pieces",
    categorySlug: "snacks",
    variants: single(450),
  },
  {
    name: "Chicken Shami Kabab",
    slug: "chicken-shami-kabab",
    description: null,
    categorySlug: "snacks",
    variants: single(60),
  },
  {
    name: "Chicken Chapli Kabab",
    slug: "chicken-chapli-kabab",
    description: null,
    categorySlug: "snacks",
    variants: single(120),
  },
  {
    name: "Loaded Fries",
    slug: "loaded-fries",
    description: null,
    categorySlug: "snacks",
    variants: single(500),
  },

  // ─── Cream Chaat ───
  {
    name: "Cream Chaat 1 KG",
    slug: "cream-chaat-1kg",
    description: null,
    categorySlug: "cream-chaat",
    variants: single(900),
  },
  {
    name: "Cream Chaat",
    slug: "cream-chaat",
    description: null,
    categorySlug: "cream-chaat",
    variants: single(200),
  },
  {
    name: "Cream Chaat Special",
    slug: "cream-chaat-special",
    description: null,
    categorySlug: "cream-chaat",
    variants: single(250),
  },

  // ─── Shakes ───
  {
    name: "Apple Banana Shake",
    slug: "apple-banana-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(200),
  },
  {
    name: "Mango Shake",
    slug: "mango-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(200),
  },
  {
    name: "Strawberry Shake",
    slug: "strawberry-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(200),
  },
  {
    name: "Khoya Khajoor Shake",
    slug: "khoya-khajoor-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(300),
  },
  {
    name: "Khajoor Shake",
    slug: "khajoor-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(200),
  },
  {
    name: "Khajoor Badam Shake",
    slug: "khajoor-badam-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(250),
  },
  {
    name: "Oreo Shake",
    slug: "oreo-shake",
    description: null,
    categorySlug: "shakes",
    variants: single(250),
  },
  {
    name: "Mint Margarita",
    slug: "mint-margarita",
    description: null,
    categorySlug: "shakes",
    variants: single(150),
  },
  {
    name: "Fresh Lime",
    slug: "fresh-lime",
    description: null,
    categorySlug: "shakes",
    variants: single(180),
  },

  // ─── Pizza ───
  {
    name: "Chicken Tikka Pizza",
    slug: "chicken-tikka-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(450, 850, 1200, 1700),
  },
  {
    name: "Chicken Fajita Pizza",
    slug: "chicken-fajita-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(450, 850, 1200, 1700),
  },
  {
    name: "Chicken Kebab Pizza",
    slug: "chicken-kebab-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(450, 1000, 1400, 1900),
  },
  {
    name: "Malai Boti Pizza",
    slug: "malai-boti-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(500, 1000, 1500, 2000),
  },
  {
    name: "Cheese Stuffer Pizza",
    slug: "cheese-stuffer-pizza",
    description: null,
    categorySlug: "pizza",
    variants: mlfPizza(1000, 1500, 2000),
  },
  {
    name: "Kebab Stuffer Pizza",
    slug: "kebab-stuffer-pizza",
    description: null,
    categorySlug: "pizza",
    variants: mlfPizza(1000, 1500, 2000),
  },
  {
    name: "Crunch Pizza",
    slug: "crunch-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(600, 1000, 1500, 1900),
  },
  {
    name: "Eat and Drink Special Pizza",
    slug: "eat-and-drink-special-pizza",
    description: null,
    categorySlug: "pizza",
    variants: smlfPizza(500, 1000, 1500, 1950),
  },
];
