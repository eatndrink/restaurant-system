import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function seedMenuData() {
  console.log('🍽️ Creating sample menu data for each outlet...')

  const tenants = await prisma.tenant.findMany()
  let totalItems = 0

  for (const tenant of tenants) {
    console.log(`📋 Creating menu for ${tenant.name}...`)

    // Create a "Default" variant for this tenant
    const defaultVariant = await prisma.variant.upsert({
      where: { tenantId_name: { tenantId: tenant.id, name: 'Default' } },
      update: {},
      create: {
        tenantId: tenant.id,
        name: 'Default',
        sortOrder: 0,
      },
    })

    // Create categories for this tenant
    const categories = [
      { name: 'Appetizers', slug: 'appetizers', sortOrder: 1 },
      { name: 'Main Courses', slug: 'main-courses', sortOrder: 2 },
      { name: 'Beverages', slug: 'beverages', sortOrder: 3 },
      { name: 'Desserts', slug: 'desserts', sortOrder: 4 }
    ]

    const createdCategories = []
    for (const categoryData of categories) {
      const category = await prisma.category.upsert({
        where: { tenantId_slug: { tenantId: tenant.id, slug: categoryData.slug } },
        update: categoryData,
        create: {
          ...categoryData,
          tenantId: tenant.id
        }
      })
      createdCategories.push(category)
    }

    // Create products for each category
    const menuItems = [
      // Appetizers
      {
        name: 'Chicken Wings',
        slug: 'chicken-wings',
        description: 'Crispy chicken wings with special sauce',
        price: 850.00,
        costPrice: 300.00,
        categorySlug: 'appetizers',
        sku: `${tenant.slug.toUpperCase()}-CW-001`
      },
      {
        name: 'Spring Rolls',
        slug: 'spring-rolls',
        description: 'Fresh vegetable spring rolls',
        price: 650.00,
        costPrice: 200.00,
        categorySlug: 'appetizers',
        sku: `${tenant.slug.toUpperCase()}-SR-001`
      },

      // Main Courses
      {
        name: 'Chicken Karahi',
        slug: 'chicken-karahi',
        description: 'Traditional chicken karahi with naan',
        price: 1200.00,
        costPrice: 400.00,
        categorySlug: 'main-courses',
        sku: `${tenant.slug.toUpperCase()}-CK-001`
      },
      {
        name: 'Biryani',
        slug: 'biryani',
        description: 'Aromatic basmati rice with chicken',
        price: 950.00,
        costPrice: 350.00,
        categorySlug: 'main-courses',
        sku: `${tenant.slug.toUpperCase()}-BR-001`
      },

      // Beverages
      {
        name: 'Fresh Lime',
        slug: 'fresh-lime',
        description: 'Freshly squeezed lime juice',
        price: 250.00,
        costPrice: 50.00,
        categorySlug: 'beverages',
        sku: `${tenant.slug.toUpperCase()}-FL-001`
      },
      {
        name: 'Lassi',
        slug: 'lassi',
        description: 'Traditional yogurt drink',
        price: 300.00,
        costPrice: 80.00,
        categorySlug: 'beverages',
        sku: `${tenant.slug.toUpperCase()}-LS-001`
      },

      // Desserts
      {
        name: 'Kheer',
        slug: 'kheer',
        description: 'Traditional rice pudding',
        price: 400.00,
        costPrice: 120.00,
        categorySlug: 'desserts',
        sku: `${tenant.slug.toUpperCase()}-KH-001`
      }
    ]

    for (const itemData of menuItems) {
      const { categorySlug, price, costPrice, sku, ...productFields } = itemData
      const category = createdCategories.find(c => c.slug === categorySlug)

      if (category) {
        const product = await prisma.product.upsert({
          where: { tenantId_slug: { tenantId: tenant.id, slug: productFields.slug } },
          update: productFields,
          create: {
            ...productFields,
            tenantId: tenant.id,
            categoryId: category.id,
          }
        })

        // Create ProductVariant with the Default variant
        await prisma.productVariant.upsert({
          where: { productId_variantId: { productId: product.id, variantId: defaultVariant.id } },
          update: { price, costPrice, sku },
          create: {
            productId: product.id,
            variantId: defaultVariant.id,
            price,
            costPrice,
            sku,
          },
        })

        totalItems++
      }
    }

    console.log(`✅ Created ${menuItems.length} menu items for ${tenant.name}`)
  }

  console.log(`✅ Created ${totalItems} total menu items across all outlets`)
  return totalItems
}
