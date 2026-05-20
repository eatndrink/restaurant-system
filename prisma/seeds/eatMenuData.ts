import { seedPrisma as prisma } from "./client";
import {
  eatCategoryDefinitions,
  eatMenuItems,
  eatVariantDefinitions,
} from "./data/eat-menu";

interface MenuTenant {
  id: string;
  slug: string;
  name: string;
}

export async function seedEatMenuForTenant(tenant: MenuTenant) {
  const tenantPrefix = tenant.slug.toUpperCase();
  let itemCount = 0;

  console.log(`📋 Creating menu for ${tenant.name}...`);

  const variantMap = new Map<string, string>();
  for (const variantDefinition of eatVariantDefinitions) {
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
  for (const categoryDefinition of eatCategoryDefinitions) {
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

  for (const item of eatMenuItems) {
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
