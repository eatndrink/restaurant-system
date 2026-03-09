import { seedPrisma as prisma } from "./client";

export async function checkMultiTenantSetup() {
  console.log("🔍 Checking Multi-Tenant Setup...\n");

  // Check tenants
  const tenants = await prisma.tenant.findMany({
    include: {
      users: true,
      categories: {
        include: {
          products: true,
        },
      },
      settings: true,
    },
  });

  console.log("🏢 Tenants (Outlets):");
  for (const tenant of tenants) {
    console.log(`\n🏪 ${tenant.name} (${tenant.slug})`);
    console.log(`   📍 Address: ${tenant.address}`);
    console.log(`   📞 Phone: ${tenant.phone}`);
    console.log(`   👥 Employees: ${tenant.users.length}`);
    console.log(`   📂 Categories: ${tenant.categories.length}`);
    const totalProducts = tenant.categories.reduce(
      (sum, cat) => sum + cat.products.length,
      0,
    );
    console.log(`   🍽️ Menu Items: ${totalProducts}`);
    console.log(
      `   ⚙️ Settings: ${tenant.settings ? "Configured" : "Not configured"}`,
    );

    if (tenant.users.length > 0) {
      console.log(`   👤 Staff: ${tenant.users.map((u) => u.name).join(", ")}`);
    }
  }

  // Check global users (super admin)
  const globalUsers = await prisma.userProfile.findMany({
    where: { tenantId: null },
    include: {
      roles: true,
    },
  });

  if (globalUsers.length > 0) {
    console.log(`\n🌐 Global Users (Super Admins):`);
    for (const user of globalUsers) {
      console.log(`   � ${user.name} (${user.email})`);
      console.log(
        `   🎭 Roles: ${user.roles.map((r: any) => r.name).join(", ")}`,
      );
    }
  }

  // Check roles and permissions
  const roles = await prisma.role.findMany({
    include: {
      permissions: true,
      users: true,
    },
  });

  console.log(`\n🎭 Roles and Permissions:`);
  for (const role of roles) {
    console.log(`\n� ${role.name} (${role.description})`);
    console.log(`   📋 Permissions: ${role.permissions.length}`);
    console.log(`   👥 Users: ${role.users.length}`);

    const groupedPermissions: Record<string, string[]> = {};
    role.permissions.forEach((p: any) => {
      if (!groupedPermissions[p.resource]) {
        groupedPermissions[p.resource] = [];
      }
      groupedPermissions[p.resource].push(p.action);
    });

    Object.entries(groupedPermissions).forEach(([resource, actions]) => {
      console.log(`   - ${resource}: ${actions.join(", ")}`);
    });
  }

  // Summary
  const totalPermissions = await prisma.permission.count();
  const totalUsers = await prisma.userProfile.count();
  const totalProducts = await prisma.product.count();

  console.log(`\n📊 Multi-Tenant Summary:`);
  console.log(`   🏢 Tenants: ${tenants.length}`);
  console.log(`   👥 Total Users: ${totalUsers}`);
  console.log(`   🎭 Roles: ${roles.length}`);
  console.log(`   📋 Permissions: ${totalPermissions}`);
  console.log(`   🍽️ Total Menu Items: ${totalProducts}`);

  console.log("\n✅ Multi-tenant system is ready!");
}

// Keep the old function for backward compatibility
export async function checkRBACSetup() {
  return checkMultiTenantSetup();
}
