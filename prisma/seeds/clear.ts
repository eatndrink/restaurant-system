import { seedPrisma as prisma } from "./client";

export async function clearDatabase() {
  console.log("🧹 Clearing database...\n");

  try {
    // Delete in order respecting foreign key constraints
    // Leaf tables first, then parents

    const deletedExpenses = await prisma.expense.deleteMany();
    console.log(`   Deleted ${deletedExpenses.count} expenses`);

    const deletedExpenseCategories = await prisma.expenseCategory.deleteMany();
    console.log(
      `   Deleted ${deletedExpenseCategories.count} expense categories`,
    );

    const deletedDemandItems = await prisma.dailyDemandItem.deleteMany();
    console.log(`   Deleted ${deletedDemandItems.count} daily demand items`);

    const deletedDemands = await prisma.dailyDemand.deleteMany();
    console.log(`   Deleted ${deletedDemands.count} daily demands`);

    const deletedDailyInventories = await prisma.dailyInventory.deleteMany();
    console.log(
      `   Deleted ${deletedDailyInventories.count} daily inventories`,
    );

    const deletedInventoryLogs = await prisma.inventoryLog.deleteMany();
    console.log(`   Deleted ${deletedInventoryLogs.count} inventory logs`);

    const deletedProductIngredients =
      await prisma.productIngredient.deleteMany();
    console.log(
      `   Deleted ${deletedProductIngredients.count} product ingredients`,
    );

    const deletedOrderItems = await prisma.orderItem.deleteMany();
    console.log(`   Deleted ${deletedOrderItems.count} order items`);

    const deletedOrders = await prisma.order.deleteMany();
    console.log(`   Deleted ${deletedOrders.count} orders`);

    const deletedBusinessSessions = await prisma.businessSession.deleteMany();
    console.log(
      `   Deleted ${deletedBusinessSessions.count} business sessions`,
    );

    const deletedTables = await prisma.table.deleteMany();
    console.log(`   Deleted ${deletedTables.count} tables`);

    const deletedProductVariants = await prisma.productVariant.deleteMany();
    console.log(`   Deleted ${deletedProductVariants.count} product variants`);

    const deletedProducts = await prisma.product.deleteMany();
    console.log(`   Deleted ${deletedProducts.count} products`);

    const deletedVariants = await prisma.variant.deleteMany();
    console.log(`   Deleted ${deletedVariants.count} variants`);

    const deletedIngredients = await prisma.ingredient.deleteMany();
    console.log(`   Deleted ${deletedIngredients.count} ingredients`);

    const deletedCategories = await prisma.category.deleteMany();
    console.log(`   Deleted ${deletedCategories.count} categories`);

    const deletedMediaAssets = await prisma.mediaAsset.deleteMany();
    console.log(`   Deleted ${deletedMediaAssets.count} media assets`);

    const deletedTokens = await prisma.tokenBlacklist.deleteMany();
    console.log(`   Deleted ${deletedTokens.count} blacklisted tokens`);

    const deletedUsers = await prisma.userProfile.deleteMany();
    console.log(`   Deleted ${deletedUsers.count} users`);

    const deletedSettings = await prisma.tenantSettings.deleteMany();
    console.log(`   Deleted ${deletedSettings.count} tenant settings`);

    const deletedTenants = await prisma.tenant.deleteMany();
    console.log(`   Deleted ${deletedTenants.count} tenants`);

    const deletedRoles = await prisma.role.deleteMany();
    console.log(`   Deleted ${deletedRoles.count} roles`);

    const deletedPermissions = await prisma.permission.deleteMany();
    console.log(`   Deleted ${deletedPermissions.count} permissions`);

    console.log("\n✅ Database cleared successfully");
  } catch (error) {
    console.error("❌ Error clearing database:", error);
    throw error;
  }
}
