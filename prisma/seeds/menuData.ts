import { seedPrisma as prisma } from "./client";
import {
  productionCategoryDefinitions,
  productionMenuItems,
  productionVariantDefinitions,
} from "./data/production-menu";

interface MenuTenant {
  id: string;
  slug: string;
  name: string;
}

export async function seedMenuForTenant(tenant: MenuTenant) {
  const tenantPrefix = tenant.slug.toUpperCase();
  let itemCount = 0;

  console.log(`📋 Creating menu for ${tenant.name}...`);

  const variantMap = new Map<string, string>();
  for (const variantDefinition of productionVariantDefinitions) {
    const variant = await prisma.variant.upsert({
      where: {
        tenantId_name: { tenantId: tenant.id, name: variantDefinition.name },
      },
      update: { sortOrder: variantDefinition.sortOrder },
      create: {
        tenantId: tenant.id,
        name: variantDefinition.name,
        sortOrder: variantDefinition.sortOrder,
      },
    });

    variantMap.set(variantDefinition.name, variant.id);
  }

  const categoryMap = new Map<string, string>();
  for (const categoryDefinition of productionCategoryDefinitions) {
    const category = await prisma.category.upsert({
      where: {
        tenantId_slug: { tenantId: tenant.id, slug: categoryDefinition.slug },
      },
      update: {
        name: categoryDefinition.name,
        sortOrder: categoryDefinition.sortOrder,
      },
      create: {
        ...categoryDefinition,
        tenantId: tenant.id,
      },
    });

    categoryMap.set(categoryDefinition.slug, category.id);
  }

  for (const item of productionMenuItems) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: item.slug } },
      update: {
        categoryId,
        name: item.name,
        description: item.description,
      },
      create: {
        tenantId: tenant.id,
        categoryId,
        name: item.name,
        slug: item.slug,
        description: item.description,
      },
    });

    for (const variantSeed of item.variants) {
      const variantId = variantMap.get(variantSeed.variantName);
      if (!variantId) continue;

      const sku = `${tenantPrefix}-${item.slug.slice(0, 6).toUpperCase()}-${variantSeed.skuSuffix}`;

      await prisma.productVariant.upsert({
        where: {
          productId_variantId: {
            productId: product.id,
            variantId,
          },
        },
        update: {
          price: variantSeed.price,
          costPrice: variantSeed.costPrice ?? null,
          sku,
        },
        create: {
          productId: product.id,
          variantId,
          price: variantSeed.price,
          costPrice: variantSeed.costPrice ?? null,
          sku,
        },
      });
    }

    itemCount++;
  }

  console.log(`✅ Created ${itemCount} menu items for ${tenant.name}`);
  return itemCount;
}

export async function seedMenuData() {
  console.log("🍽️ Creating menu data for each outlet...");

  const tenants = await prisma.tenant.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
    },
  });
  let totalItems = 0;

  for (const tenant of tenants) {
    totalItems += await seedMenuForTenant(tenant);
  }

  console.log(`✅ Created ${totalItems} total menu items across all outlets`);
  return totalItems;
}
