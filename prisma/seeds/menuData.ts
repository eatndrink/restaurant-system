import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface SeedVariant {
  name: string
  sortOrder: number
}

interface ProductVariantSeed {
  variantName: string
  price: number
  costPrice?: number
  skuSuffix: string
}

interface SeedMenuItem {
  name: string
  slug: string
  description: string | null
  categorySlug: string
  variants: ProductVariantSeed[]
}

const variantDefinitions: SeedVariant[] = [
  { name: 'Default', sortOrder: 0 },
  { name: 'Small', sortOrder: 1 },
  { name: 'Medium', sortOrder: 2 },
  { name: 'Large', sortOrder: 3 },
  { name: '6 Pcs', sortOrder: 4 },
  { name: '12 Pcs', sortOrder: 5 },
  { name: '1 Pc', sortOrder: 6 },
  { name: '5 Pcs', sortOrder: 7 },
  { name: '20 Pcs', sortOrder: 8 },
  { name: 'Family', sortOrder: 9 },
]

const categoryDefinitions = [
  { name: 'Pizza', slug: 'pizza', sortOrder: 1 },
  { name: 'Somewhat Special', slug: 'somewhat-special', sortOrder: 2 },
  { name: 'Promotion', slug: 'promotion', sortOrder: 3 },
  { name: 'Burger', slug: 'burger', sortOrder: 4 },
  { name: 'Taste the Magic', slug: 'taste-the-magic', sortOrder: 5 },
  { name: 'Broast', slug: 'broast', sortOrder: 6 },
  { name: 'Fryer', slug: 'fryer', sortOrder: 7 },
  { name: 'Rolls', slug: 'rolls', sortOrder: 8 },
  { name: 'Deals', slug: 'deals', sortOrder: 9 },
  { name: 'Drinks', slug: 'drinks', sortOrder: 10 },
]

const sml = (s: number, m: number, l: number, costBase?: number): ProductVariantSeed[] => [
  { variantName: 'Small', price: s, costPrice: costBase ? costBase : undefined, skuSuffix: 'SM' },
  { variantName: 'Medium', price: m, costPrice: costBase ? costBase * 1.8 : undefined, skuSuffix: 'MD' },
  { variantName: 'Large', price: l, costPrice: costBase ? costBase * 2.5 : undefined, skuSuffix: 'LG' },
]

const ml = (m: number, l: number, costBase?: number): ProductVariantSeed[] => [
  { variantName: 'Medium', price: m, costPrice: costBase ? costBase : undefined, skuSuffix: 'MD' },
  { variantName: 'Large', price: l, costPrice: costBase ? costBase * 1.5 : undefined, skuSuffix: 'LG' },
]

const single = (price: number, costPrice?: number): ProductVariantSeed[] => [
  { variantName: 'Default', price, costPrice, skuSuffix: 'DEF' },
]

const menuItems: SeedMenuItem[] = [
  // ─── Pizza (S/M/L) ───
  { name: 'Chicken Tikka', slug: 'chicken-tikka', description: 'Chicken tikka, onion, bell pepper, black olive', categorySlug: 'pizza', variants: sml(550, 1100, 1600, 180) },
  { name: 'Chicken Fajita', slug: 'chicken-fajita', description: 'Chicken fajita, onion & bell pepper', categorySlug: 'pizza', variants: sml(550, 1100, 1600, 180) },
  { name: 'Chicken Supreme', slug: 'chicken-supreme', description: 'Tikka, fajita, smoked chicken, onion, bell pepper', categorySlug: 'pizza', variants: sml(550, 1100, 1600, 200) },
  { name: 'Hot & Spicy', slug: 'hot-and-spicy', description: 'Spicy chicken, chicken sausage, tomato, mushroom, onion, bell pepper', categorySlug: 'pizza', variants: sml(550, 1100, 1600, 190) },
  { name: 'Achari Punjabi', slug: 'achari-punjabi', description: 'Chicken achari, sausage, tomato, mushroom, black olive', categorySlug: 'pizza', variants: sml(550, 1100, 1600, 190) },
  { name: 'Cheese Lover', slug: 'cheese-lover', description: 'Loaded with mozzarella and cheddar cheese', categorySlug: 'pizza', variants: sml(500, 1000, 1450, 160) },
  { name: 'Vegetable Pizza', slug: 'vegetable-pizza', description: 'Fresh seasonal vegetables with cheese', categorySlug: 'pizza', variants: sml(500, 1000, 1450, 150) },

  // ─── Somewhat Special (M/L) ───
  { name: 'Real Kabab Crust', slug: 'real-kabab-crust', description: 'Special kabab crust pizza', categorySlug: 'somewhat-special', variants: ml(1250, 1750, 400) },
  { name: 'Real Lasagne', slug: 'real-lasagne', description: 'Special lasagne pizza fusion', categorySlug: 'somewhat-special', variants: ml(1300, 1750, 420) },
  { name: 'Super Supreme', slug: 'super-supreme', description: 'Loaded with premium toppings', categorySlug: 'somewhat-special', variants: ml(1200, 1700, 380) },
  { name: 'Special Malai', slug: 'special-malai', description: 'Creamy malai chicken special pizza', categorySlug: 'somewhat-special', variants: ml(1200, 1700, 380) },

  // ─── Promotion ───
  { name: 'Duo Box', slug: 'duo-box', description: '1 Small Pizza + 6 pcs wings + 500ml drink', categorySlug: 'promotion', variants: single(840, 350) },

  // ─── Burger (Default) ───
  { name: 'Zinger Burger', slug: 'zinger-burger', description: 'Crispy zinger chicken burger', categorySlug: 'burger', variants: single(400, 150) },
  { name: 'Zinger Cheese Burger', slug: 'zinger-cheese-burger', description: 'Zinger burger with melted cheese', categorySlug: 'burger', variants: single(450, 170) },
  { name: 'Pizza Burger', slug: 'pizza-burger', description: 'Pizza-style burger with special sauce', categorySlug: 'burger', variants: single(550, 200) },
  { name: 'Tower Burger', slug: 'tower-burger', description: 'Double patty tower burger', categorySlug: 'burger', variants: single(600, 220) },
  { name: 'Zinger Tower Burger', slug: 'zinger-tower-burger', description: 'Zinger double patty tower', categorySlug: 'burger', variants: single(600, 230) },
  { name: 'Chapli Burger', slug: 'chapli-burger', description: 'Traditional chapli kabab burger', categorySlug: 'burger', variants: single(300, 110) },
  { name: 'Crunch Burger', slug: 'crunch-burger', description: 'Crispy crunch chicken burger', categorySlug: 'burger', variants: single(300, 110) },
  { name: 'Make it a Meal', slug: 'make-it-a-meal', description: 'Add a drink and regular fries to any burger', categorySlug: 'burger', variants: single(180, 70) },

  // ─── Taste the Magic ───
  { name: 'Pizza Paratha', slug: 'pizza-paratha', description: 'Fusion pizza paratha', categorySlug: 'taste-the-magic', variants: single(500, 180) },
  { name: 'Real California Pizza', slug: 'real-california-pizza', description: 'California-style premium pizza', categorySlug: 'taste-the-magic', variants: ml(1350, 1850, 450) },
  { name: 'Creamy Pasta', slug: 'creamy-pasta', description: 'Rich creamy chicken pasta', categorySlug: 'taste-the-magic', variants: ml(550, 750, 200) },

  // ─── Broast (Default) ───
  { name: 'Quarter Broast', slug: 'quarter-broast', description: '1 leg + 1 breast + bun + dip + fries + drink', categorySlug: 'broast', variants: single(799, 300) },
  { name: 'Half Broast', slug: 'half-broast', description: '1 leg + 2 wings + 1 breast + 2 bun + dip + fries + 500ml drink', categorySlug: 'broast', variants: single(1399, 520) },
  { name: 'Full Broast', slug: 'full-broast', description: '2 leg + 2 wings + 2 breast + 4 bun + 2 dip + fries + 1ltr drink', categorySlug: 'broast', variants: single(2499, 900) },

  // ─── Fryer (various variants) ───
  { name: 'Hot Wings', slug: 'hot-wings', description: 'Spicy crispy chicken wings', categorySlug: 'fryer', variants: [
    { variantName: '6 Pcs', price: 300, costPrice: 120, skuSuffix: '6P' },
    { variantName: '12 Pcs', price: 600, costPrice: 230, skuSuffix: '12P' },
  ]},
  { name: 'Nuggets', slug: 'nuggets', description: 'Golden chicken nuggets', categorySlug: 'fryer', variants: [
    { variantName: '6 Pcs', price: 300, costPrice: 110, skuSuffix: '6P' },
    { variantName: '12 Pcs', price: 600, costPrice: 210, skuSuffix: '12P' },
  ]},
  { name: 'Hot Shots', slug: 'hot-shots', description: 'Bite-sized spicy chicken pieces', categorySlug: 'fryer', variants: [
    { variantName: '20 Pcs', price: 700, costPrice: 280, skuSuffix: '20P' },
  ]},
  { name: 'Chicken Piece', slug: 'chicken-piece', description: 'Crispy fried chicken piece', categorySlug: 'fryer', variants: [
    { variantName: '1 Pc', price: 300, costPrice: 120, skuSuffix: '1P' },
    { variantName: '5 Pcs', price: 1350, costPrice: 540, skuSuffix: '5P' },
  ]},
  { name: 'Fries', slug: 'fries', description: 'Crispy golden french fries', categorySlug: 'fryer', variants: [
    { variantName: 'Large', price: 250, costPrice: 80, skuSuffix: 'LG' },
    { variantName: 'Family', price: 350, costPrice: 120, skuSuffix: 'FM' },
  ]},
  { name: 'Loaded Fries', slug: 'loaded-fries', description: 'Fries loaded with cheese and toppings', categorySlug: 'fryer', variants: single(650, 250) },

  // ─── Rolls (Default) ───
  { name: 'Zingab Fusion Roll', slug: 'zingab-fusion-roll', description: 'Signature fusion roll', categorySlug: 'rolls', variants: single(700, 250) },
  { name: 'Spin Roll', slug: 'spin-roll', description: 'Crispy spin roll with chicken', categorySlug: 'rolls', variants: single(600, 220) },
  { name: 'Crunch Paratha', slug: 'crunch-paratha', description: 'Crunchy chicken paratha roll', categorySlug: 'rolls', variants: single(300, 110) },
  { name: 'Kabab Paratha', slug: 'kabab-paratha', description: 'Kabab-stuffed paratha roll', categorySlug: 'rolls', variants: single(300, 110) },
  { name: 'Zinger Paratha', slug: 'zinger-paratha', description: 'Zinger chicken paratha roll', categorySlug: 'rolls', variants: single(400, 150) },

  // ─── Deals (Default) ───
  { name: 'Deal 1', slug: 'deal-1', description: '1 Large Pizza, 1 Medium Pizza, 1 Small Pizza and 1.5L Drink', categorySlug: 'deals', variants: single(3250, 1200) },
  { name: 'Deal 2', slug: 'deal-2', description: '2 Large Pizza, Family Fries, 8 Nuggets and 2 1.5L Drinks', categorySlug: 'deals', variants: single(4200, 1500) },
  { name: 'Deal 3', slug: 'deal-3', description: '2 Medium Pizza, 8 Nuggets, Large Fries and 1.5L Drink', categorySlug: 'deals', variants: single(2950, 1100) },
  { name: 'Deal 4', slug: 'deal-4', description: '1 Large Pizza, 4 Nuggets and 1.5L Drink', categorySlug: 'deals', variants: single(2150, 800) },
  { name: 'Deal 5', slug: 'deal-5', description: '5 Paratha of your choice (Crunch | Kabab) and 1.5L Drink', categorySlug: 'deals', variants: single(1700, 650) },
  { name: 'Deal 6', slug: 'deal-6', description: '5 Zinger Burgers and 1.5L Drink', categorySlug: 'deals', variants: single(2100, 800) },
  { name: 'Deal 7', slug: 'deal-7', description: '2 Zinger Burgers and 500ml Drink (Dine In Only)', categorySlug: 'deals', variants: single(850, 320) },
  { name: 'Deal 8', slug: 'deal-8', description: 'Small Pizza, Regular Fries, Regular Drink (Dine In Only)', categorySlug: 'deals', variants: single(900, 340) },

  // ─── Drinks (Default) ───
  { name: '1.5 Litre Drink', slug: '1-5-litre-drink', description: '1.5 litre soft drink', categorySlug: 'drinks', variants: single(250, 100) },
  { name: '1 Litre Drink', slug: '1-litre-drink', description: '1 litre soft drink', categorySlug: 'drinks', variants: single(200, 80) },
  { name: '500ml Drink', slug: '500ml-drink', description: '500ml soft drink', categorySlug: 'drinks', variants: single(150, 60) },
  { name: 'Regular Drink', slug: 'regular-drink', description: 'Regular soft drink', categorySlug: 'drinks', variants: single(80, 30) },
  { name: 'Tin/Can', slug: 'tin-can', description: 'Canned soft drink', categorySlug: 'drinks', variants: single(150, 60) },
  { name: 'Mineral Water Large', slug: 'mineral-water-large', description: 'Large mineral water bottle', categorySlug: 'drinks', variants: single(120, 40) },
  { name: 'Mineral Water', slug: 'mineral-water', description: 'Small mineral water bottle', categorySlug: 'drinks', variants: single(60, 20) },
]

export async function seedMenuData() {
  console.log('🍽️ Creating sample menu data for each outlet...')

  const tenants = await prisma.tenant.findMany()
  let totalItems = 0

  for (const tenant of tenants) {
    console.log(`📋 Creating menu for ${tenant.name}...`)
    const tenantPrefix = tenant.slug.toUpperCase()

    const variantMap = new Map<string, string>()
    for (const v of variantDefinitions) {
      const variant = await prisma.variant.upsert({
        where: { tenantId_name: { tenantId: tenant.id, name: v.name } },
        update: { sortOrder: v.sortOrder },
        create: { tenantId: tenant.id, name: v.name, sortOrder: v.sortOrder },
      })
      variantMap.set(v.name, variant.id)
    }

    const categoryMap = new Map<string, string>()
    for (const cat of categoryDefinitions) {
      const category = await prisma.category.upsert({
        where: { tenantId_slug: { tenantId: tenant.id, slug: cat.slug } },
        update: { name: cat.name, sortOrder: cat.sortOrder },
        create: { ...cat, tenantId: tenant.id },
      })
      categoryMap.set(cat.slug, category.id)
    }

    for (const item of menuItems) {
      const categoryId = categoryMap.get(item.categorySlug)
      if (!categoryId) continue

      const product = await prisma.product.upsert({
        where: { tenantId_slug: { tenantId: tenant.id, slug: item.slug } },
        update: { name: item.name, description: item.description },
        create: {
          tenantId: tenant.id,
          categoryId,
          name: item.name,
          slug: item.slug,
          description: item.description,
        },
      })

      for (const v of item.variants) {
        const variantId = variantMap.get(v.variantName)
        if (!variantId) continue

        const sku = `${tenantPrefix}-${item.slug.slice(0, 6).toUpperCase()}-${v.skuSuffix}`

        await prisma.productVariant.upsert({
          where: { productId_variantId: { productId: product.id, variantId } },
          update: { price: v.price, costPrice: v.costPrice ?? null, sku },
          create: {
            productId: product.id,
            variantId,
            price: v.price,
            costPrice: v.costPrice ?? null,
            sku,
          },
        })
      }

      totalItems++
    }

    console.log(`✅ Created ${menuItems.length} menu items for ${tenant.name}`)
  }

  console.log(`✅ Created ${totalItems} total menu items across all outlets`)
  return totalItems
}
