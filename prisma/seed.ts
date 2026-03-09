import { clearDatabase } from "./seeds/clear";
import { seedPrisma as prisma } from "./seeds/client";
import { seedPermissions } from "./seeds/permissions";
import { seedRoles } from "./seeds/roles";
import { seedTenants } from "./seeds/tenants";
import { seedUsers } from "./seeds/users";
import { seedMenuData } from "./seeds/menuData";
import { seedTables } from "./seeds/tables";
import { seedExpenseCategories } from "./seeds/expenseCategories";
import { checkMultiTenantSetup } from "./seeds/verification";

async function main() {
  console.log("🌱 Starting development database seeding...\n");

  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Refusing to run the destructive development seed in production. Use `bun run db:bootstrap:prod` instead.",
      );
    }

    // 0. Clear existing data
    await clearDatabase();
    console.log("");

    // 1. Seed permissions (global)
    await seedPermissions();

    // 2. Seed roles (global)
    await seedRoles();

    // 3. Create tenants (outlets)
    await seedTenants();

    // 4. Create users (super admin + outlet employees)
    await seedUsers();

    // 5. Seed sample menu data for each tenant
    await seedMenuData();

    // 6. Seed tables for each tenant
    await seedTables();

    // 7. Seed default expense categories for each tenant
    await seedExpenseCategories();

    console.log("\n🎉 Multi-tenant database seeding completed successfully!");

    // 7. Verify everything is set up correctly
    console.log("\n" + "=".repeat(60));
    await checkMultiTenantSetup();
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
