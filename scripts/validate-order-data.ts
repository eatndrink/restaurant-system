import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function validateOrderData() {
  console.log("🔍 Validating Order Prerequisites...\n");

  let hasErrors = false;

  try {
    // 1. Check tenants exist
    const tenants = await prisma.tenant.findMany({
      include: {
        settings: true,
      },
    });

    if (tenants.length === 0) {
      console.error(
        "❌ No tenants found. Run `bun run db:seed:dev` locally or complete the production bootstrap and outlet setup.",
      );
      hasErrors = true;
    } else {
      console.log(`✅ Found ${tenants.length} tenant(s)`);

      for (const tenant of tenants) {
        console.log(`\n🏢 ${tenant.name} (${tenant.id})`);

        // Check tenant settings
        if (!tenant.settings) {
          console.error(`   ❌ No settings configured`);
          hasErrors = true;
        } else {
          console.log(
            `   ✅ Settings: ${tenant.settings.workflowTemplate} workflow`,
          );
        }

        // Check products
        const productCount = await prisma.product.count({
          where: { tenantId: tenant.id, isActive: true },
        });

        if (productCount === 0) {
          console.error(`   ❌ No products found`);
          hasErrors = true;
        } else {
          console.log(`   ✅ Products: ${productCount}`);
        }

        // Check categories
        const categoryCount = await prisma.category.count({
          where: { tenantId: tenant.id },
        });

        if (categoryCount === 0) {
          console.error(`   ❌ No categories found`);
          hasErrors = true;
        } else {
          console.log(`   ✅ Categories: ${categoryCount}`);
        }

        // Check tables
        const tableCount = await prisma.table.count({
          where: { tenantId: tenant.id },
        });

        if (tableCount === 0) {
          console.warn(`   ⚠️  No tables found (required for DINE_IN orders)`);
        } else {
          console.log(`   ✅ Tables: ${tableCount}`);
        }

        // Check users
        const userCount = await prisma.userProfile.count({
          where: { tenantId: tenant.id, isActive: true },
        });

        if (userCount === 0) {
          console.error(`   ❌ No users found`);
          hasErrors = true;
        } else {
          console.log(`   ✅ Users: ${userCount}`);
        }
      }
    }

    // 2. Validate at least one sample product with a priced variant
    const sampleVariant = await prisma.productVariant.findFirst({
      where: {
        price: { gt: 0 },
        product: { isActive: true },
      },
      include: {
        product: { include: { category: true } },
        variant: true,
      },
    });

    if (!sampleVariant) {
      console.error("\n❌ No product variants with valid prices found");
      hasErrors = true;
    } else {
      console.log(
        `\n✅ Sample Product: ${sampleVariant.product.name} (${sampleVariant.product.category.name}) - PKR ${sampleVariant.price}`,
      );
    }

    // 3. Check workflow templates
    console.log("\n📋 Workflow Template Status:");
    const templates = await prisma.tenantSettings.groupBy({
      by: ["workflowTemplate"],
      _count: true,
    });

    templates.forEach((t) => {
      console.log(`   ${t.workflowTemplate}: ${t._count} tenant(s)`);
    });

    // 4. Summary
    console.log("\n" + "=".repeat(60));

    if (hasErrors) {
      console.error(
        "❌ Validation FAILED - Run `bun run db:seed:dev` locally or finish the required production setup.",
      );
      process.exit(1);
    } else {
      console.log("✅ All order prerequisites validated successfully!");
      console.log("🚀 Ready to create orders");
    }
  } catch (error) {
    console.error("\n❌ Validation error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

validateOrderData();
