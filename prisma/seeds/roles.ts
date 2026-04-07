import { seedPrisma as prisma } from "./client";

export async function seedRoles() {
  console.log("🎭 Creating roles with permissions...");

  // Get all permissions
  const permissions = await prisma.permission.findMany();

  const rolesData = [
    {
      name: "Super Admin",
      description: "Full access to all features across all outlets",
      isSystem: true,
      permissions: permissions, // All permissions
    },
    {
      name: "Manager",
      description: "Manage outlet operations, staff, and view reports",
      isSystem: true,
      permissions: permissions.filter(
        (p) =>
          !["users", "settings"].includes(p.resource) ||
          p.action === "read" ||
          p.resource === "expenses",
      ),
    },
    {
      name: "Cashier",
      description: "Process orders and handle payments",
      isSystem: true,
      permissions: permissions.filter(
        (p) =>
          (["orders", "products", "tables"].includes(p.resource) &&
            ["read", "create", "update", "viewAll"].includes(p.action)) ||
          (p.resource === "dashboard" && p.action === "read") ||
          (p.resource === "sessions" && p.action === "read"),
      ),
    },
    {
      name: "Waiter",
      description: "Take orders and serve customers",
      isSystem: true,
      permissions: permissions.filter(
        (p) =>
          (["orders", "tables"].includes(p.resource) &&
            ["read", "create", "update"].includes(p.action)) ||
          (p.resource === "sessions" && p.action === "read"),
      ),
    },
  ];

  const createdRoles = [];
  for (const roleData of rolesData) {
    const { permissions: rolePermissions, ...roleInfo } = roleData;

    const role = await prisma.role.upsert({
      where: { name: roleInfo.name },
      update: roleInfo,
      create: {
        ...roleInfo,
        permissions: {
          connect: rolePermissions.map((p) => ({ id: p.id })),
        },
      },
    });

    // Update permissions if role already exists
    if (role) {
      await prisma.role.update({
        where: { id: role.id },
        data: {
          permissions: {
            set: rolePermissions.map((p) => ({ id: p.id })),
          },
        },
      });
    }

    createdRoles.push(role);
    console.log(
      `✅ Created role: ${role.name} with ${rolePermissions.length} permissions`,
    );
  }

  console.log(`✅ Created ${rolesData.length} roles`);
  return createdRoles;
}
