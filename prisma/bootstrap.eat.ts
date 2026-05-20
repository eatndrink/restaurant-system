import bcrypt from "bcryptjs";
import { z } from "zod";

import { normalizeAuthCode } from "../lib/shared/utils/auth-identifier.utils";

import { seedPrisma as prisma } from "./seeds/client";
import { seedEatMenuForTenant } from "./seeds/eatMenuData";
import { seedPermissions } from "./seeds/permissions";

const DEFAULT_SUPER_ADMIN_NAME = "Super Administrator";
const DEFAULT_TENANT_SETTINGS = {
  currency: "PKR",
  timezone: "Asia/Karachi",
  taxRate: 0.0,
  serviceCharge: 0.0,
  autoLogoutMins: 480,
  requirePinDaily: true,
} as const;

const bootstrapEnvSchema = z.object({
  INITIAL_SUPER_ADMIN_EMAIL: z
    .string()
    .trim()
    .toLowerCase()
    .email("INITIAL_SUPER_ADMIN_EMAIL must be a valid email address"),
  INITIAL_SUPER_ADMIN_PASSWORD: z
    .string()
    .trim()
    .min(12, "INITIAL_SUPER_ADMIN_PASSWORD must be at least 12 characters"),
  INITIAL_OUTLET_NAME: z
    .string()
    .trim()
    .min(1, "INITIAL_OUTLET_NAME is required")
    .max(100, "INITIAL_OUTLET_NAME is too long"),
  INITIAL_OUTLET_SLUG: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z
        .string()
        .min(1, "INITIAL_OUTLET_SLUG is required")
        .regex(
          /^[a-z0-9-]+$/,
          "INITIAL_OUTLET_SLUG must contain only lowercase letters, numbers, and hyphens",
        ),
    ),
  INITIAL_OUTLET_LOGIN_CODE: z
    .string()
    .trim()
    .transform(normalizeAuthCode)
    .pipe(
      z
        .string()
        .min(4, "INITIAL_OUTLET_LOGIN_CODE must be at least 4 characters")
        .max(12, "INITIAL_OUTLET_LOGIN_CODE must be at most 12 characters")
        .regex(
          /^[A-Z0-9]+$/,
          "INITIAL_OUTLET_LOGIN_CODE must contain only letters and numbers",
        ),
    ),
});

type BootstrapEnv = z.infer<typeof bootstrapEnvSchema>;

function getBootstrapEnv(): BootstrapEnv {
  const parsed = bootstrapEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error("❌ Eat bootstrap environment validation failed:");
    parsed.error.issues.forEach((issue) => {
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    });
    process.exit(1);
  }

  return parsed.data;
}

async function assertBootstrapSafe(env: BootstrapEnv) {
  const [tenantCount, productCount, users] = await Promise.all([
    prisma.tenant.count(),
    prisma.product.count(),
    prisma.userProfile.findMany({
      select: {
        id: true,
        email: true,
        tenantId: true,
      },
    }),
  ]);

  if (tenantCount > 0) {
    throw new Error(
      `Bootstrap aborted: found ${tenantCount} existing tenant(s). Database already seeded.`,
    );
  }

  if (productCount > 0) {
    throw new Error(
      `Bootstrap aborted: found ${productCount} existing product(s). Database already seeded.`,
    );
  }

  const disallowedUsers = users.filter((user) => {
    if (user.tenantId !== null) return true;
    return user.email.trim().toLowerCase() !== env.INITIAL_SUPER_ADMIN_EMAIL;
  });

  if (disallowedUsers.length > 0) {
    throw new Error(
      "Bootstrap aborted: found existing non-bootstrap users.",
    );
  }
}

async function seedSuperAdminRole() {
  const permissions = await prisma.permission.findMany();

  const role = await prisma.role.upsert({
    where: { name: "Super Admin" },
    update: {
      description: "Full access to all features across all outlets",
      isSystem: true,
    },
    create: {
      name: "Super Admin",
      description: "Full access to all features across all outlets",
      isSystem: true,
      permissions: {
        connect: permissions.map((p) => ({ id: p.id })),
      },
    },
  });

  await prisma.role.update({
    where: { id: role.id },
    data: {
      permissions: {
        set: permissions.map((p) => ({ id: p.id })),
      },
    },
  });

  console.log(`✅ Created role: Super Admin with ${permissions.length} permissions`);
  return role;
}

async function ensureSuperAdmin(env: BootstrapEnv) {
  const superAdminRole = await prisma.role.findUnique({
    where: { name: "Super Admin" },
    select: { id: true },
  });

  if (!superAdminRole) {
    throw new Error("Super Admin role was not found after role seeding.");
  }

  const existingUser = await prisma.userProfile.findUnique({
    where: { email: env.INITIAL_SUPER_ADMIN_EMAIL },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      roles: { select: { id: true } },
    },
  });

  if (!existingUser) {
    const passwordHash = await bcrypt.hash(
      env.INITIAL_SUPER_ADMIN_PASSWORD,
      12,
    );

    const user = await prisma.userProfile.create({
      data: {
        email: env.INITIAL_SUPER_ADMIN_EMAIL,
        name: DEFAULT_SUPER_ADMIN_NAME,
        passwordHash,
        mustChangePassword: true,
        roles: {
          connect: [{ id: superAdminRole.id }],
        },
      },
      select: { id: true, email: true },
    });

    console.log(`✅ Created bootstrap super admin: ${user.email}`);
    return user;
  }

  const roleIds = new Set(existingUser.roles.map((role) => role.id));
  const hasPassword = Boolean(existingUser.passwordHash);

  const updatedUser = await prisma.userProfile.update({
    where: { id: existingUser.id },
    data: {
      name: DEFAULT_SUPER_ADMIN_NAME,
      isActive: true,
      tenantId: null,
      passwordHash: hasPassword
        ? undefined
        : await bcrypt.hash(env.INITIAL_SUPER_ADMIN_PASSWORD, 12),
      mustChangePassword: hasPassword ? undefined : true,
      failedLoginAttempts: hasPassword ? undefined : 0,
      lockedUntil: hasPassword ? undefined : null,
      roles: roleIds.has(superAdminRole.id)
        ? undefined
        : { connect: [{ id: superAdminRole.id }] },
    },
    select: { id: true, email: true },
  });

  console.log(`✅ Reused bootstrap super admin: ${updatedUser.email}`);
  return updatedUser;
}

async function createInitialOutlet(env: BootstrapEnv) {
  const tenant = await prisma.tenant.create({
    data: {
      name: env.INITIAL_OUTLET_NAME,
      slug: env.INITIAL_OUTLET_SLUG,
      loginCode: env.INITIAL_OUTLET_LOGIN_CODE,
      isActive: true,
      settings: {
        create: {
          ...DEFAULT_TENANT_SETTINGS,
          receiptHeader: `Welcome to ${env.INITIAL_OUTLET_NAME}`,
          receiptFooter: "Thank you for visiting us!",
        },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      loginCode: true,
    },
  });

  console.log(
    `✅ Created initial outlet: ${tenant.name} (${tenant.loginCode})`,
  );
  return tenant;
}

async function main() {
  const env = getBootstrapEnv();

  console.log("🚀 Starting Eat & Drink bootstrap...\n");

  await assertBootstrapSafe(env);

  await seedPermissions();
  await seedSuperAdminRole();
  await ensureSuperAdmin(env);

  const tenant = await createInitialOutlet(env);
  const productCount = await seedEatMenuForTenant(tenant);

  const [permissionCount, roleCount, userCount] = await Promise.all([
    prisma.permission.count(),
    prisma.role.count(),
    prisma.userProfile.count(),
  ]);

  console.log("\n🎉 Eat & Drink bootstrap completed successfully!");
  console.log(`   Permissions: ${permissionCount}`);
  console.log(`   Roles: ${roleCount}`);
  console.log(`   Users: ${userCount}`);
  console.log("   Outlets: 1");
  console.log(`   Menu items: ${productCount}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("❌ Eat & Drink bootstrap failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
