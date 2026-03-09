import bcrypt from "bcryptjs";

import { seedPrisma as prisma } from "./client";

export async function seedUsers() {
  console.log("👥 Creating users...");

  // Get roles and tenants
  const superAdminRole = await prisma.role.findUnique({
    where: { name: "Super Admin" },
  });
  const managerRole = await prisma.role.findUnique({
    where: { name: "Manager" },
  });
  const cashierRole = await prisma.role.findUnique({
    where: { name: "Cashier" },
  });
  const waiterRole = await prisma.role.findUnique({
    where: { name: "Waiter" },
  });

  const tenants = await prisma.tenant.findMany();
  const downtownTenant = tenants.find((t) => t.slug === "rfc-downtown");
  const mallTenant = tenants.find((t) => t.slug === "rfc-mall");

  // Development-only fallback credentials for local seed data.
  const adminPin = await bcrypt.hash("000000", 10); // Super Admin PIN: 000000
  const adminPassword = await bcrypt.hash(
    process.env.INITIAL_SUPER_ADMIN_PASSWORD || "ChangeMe123456",
    10,
  );
  const managerPin = await bcrypt.hash("111111", 10); // Manager PIN: 111111
  const cashierPin = await bcrypt.hash("222222", 10); // Cashier PIN: 222222
  const waiterPin = await bcrypt.hash("333333", 10); // Waiter PIN: 333333

  const users = [
    // Super Admin (no tenant - access to all outlets)
    {
      email: "admin@rfcrestaurant.com",
      name: "Super Administrator",
      pin: adminPin,
      passwordHash: adminPassword,
      mustChangePassword: true,
      tenantId: null, // Super admin has no specific tenant
      roles: [superAdminRole],
    },

    // RFC Downtown Staff
    {
      email: "manager.downtown@rfcrestaurant.com",
      name: "Downtown Manager",
      staffCode: "DOWMGR",
      pin: managerPin,
      tenantId: downtownTenant?.id,
      roles: [managerRole],
    },
    {
      email: "cashier.downtown@rfcrestaurant.com",
      name: "Downtown Cashier",
      staffCode: "DWTCASH",
      pin: cashierPin,
      tenantId: downtownTenant?.id,
      roles: [cashierRole],
    },
    {
      email: "waiter.downtown@rfcrestaurant.com",
      name: "Downtown Waiter",
      staffCode: "DWTWAIT",
      pin: waiterPin,
      tenantId: downtownTenant?.id,
      roles: [waiterRole],
    },

    // RFC Mall Staff
    {
      email: "manager.mall@rfcrestaurant.com",
      name: "Mall Manager",
      staffCode: "MALMGR",
      pin: managerPin,
      tenantId: mallTenant?.id,
      roles: [managerRole],
    },
    {
      email: "cashier.mall@rfcrestaurant.com",
      name: "Mall Cashier",
      staffCode: "MALCASH",
      pin: cashierPin,
      tenantId: mallTenant?.id,
      roles: [cashierRole],
    },
    {
      email: "waiter.mall@rfcrestaurant.com",
      name: "Mall Waiter",
      staffCode: "MALWAIT",
      pin: waiterPin,
      tenantId: mallTenant?.id,
      roles: [waiterRole],
    },
  ];

  for (const userData of users) {
    const { roles, ...userInfo } = userData;

    const user = await prisma.userProfile.upsert({
      where: { email: userInfo.email },
      update: userInfo,
      create: {
        ...userInfo,
        roles: {
          connect: roles.filter(Boolean).map((role) => ({ id: role!.id })),
        },
      },
    });

    console.log(`✅ Created user: ${user.name} (${user.tenantId || "Global"})`);
  }

  console.log(`✅ Created ${users.length} users`);
  console.log("\n📋 Login Credentials:");
  console.log("🔑 Super Admin: admin@rfcrestaurant.com / ChangeMe123456");
  console.log("🔑 Downtown staff login: DWTN01 + DOWMGR/DWTCASH/DWTWAIT + PIN");
  console.log("🔑 Mall staff login: MALL01 + MALMGR/MALCASH/MALWAIT + PIN");

  return users.length;
}
