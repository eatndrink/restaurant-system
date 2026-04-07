import { seedPrisma as prisma } from "./client";

export async function seedPermissions() {
  console.log("📋 Creating permissions...");

  const permissions = [
    // User management
    { resource: "users", action: "create", description: "Create new users" },
    { resource: "users", action: "read", description: "View users" },
    {
      resource: "users",
      action: "update",
      description: "Update user information",
    },
    { resource: "users", action: "delete", description: "Delete users" },

    // Role management
    { resource: "roles", action: "create", description: "Create new roles" },
    { resource: "roles", action: "read", description: "View roles" },
    { resource: "roles", action: "update", description: "Update roles" },
    { resource: "roles", action: "delete", description: "Delete roles" },

    // Order management
    { resource: "orders", action: "create", description: "Create orders" },
    { resource: "orders", action: "read", description: "View orders" },
    { resource: "orders", action: "update", description: "Update orders" },
    { resource: "orders", action: "delete", description: "Cancel orders" },
    {
      resource: "orders",
      action: "manage",
      description: "Assign and reassign responsible staff on orders",
    },
    {
      resource: "orders",
      action: "viewAll",
      description: "View all orders in the outlet, not just own",
    },

    // Table management
    { resource: "tables", action: "create", description: "Create tables" },
    { resource: "tables", action: "read", description: "View tables" },
    {
      resource: "tables",
      action: "update",
      description: "Update table status",
    },
    { resource: "tables", action: "delete", description: "Remove tables" },

    // Menu management
    { resource: "products", action: "create", description: "Add menu items" },
    { resource: "products", action: "read", description: "View menu items" },
    {
      resource: "products",
      action: "update",
      description: "Update menu items",
    },
    {
      resource: "products",
      action: "delete",
      description: "Remove menu items",
    },

    // Ingredient management
    {
      resource: "ingredients",
      action: "create",
      description: "Add ingredients",
    },
    {
      resource: "ingredients",
      action: "read",
      description: "View ingredients",
    },
    {
      resource: "ingredients",
      action: "update",
      description: "Update ingredients and stock",
    },
    {
      resource: "ingredients",
      action: "delete",
      description: "Remove ingredients",
    },
    {
      resource: "ingredients",
      action: "adjust",
      description: "Adjust ingredient stock levels",
    },
    {
      resource: "ingredients",
      action: "waste",
      description: "Record ingredient waste",
    },

    // Reports
    { resource: "reports", action: "read", description: "View reports" },
    { resource: "reports", action: "export", description: "Export reports" },

    // Settings
    { resource: "settings", action: "read", description: "View settings" },
    { resource: "settings", action: "update", description: "Update settings" },

    // Expense management
    { resource: "expenses", action: "create", description: "Log expenses" },
    {
      resource: "expenses",
      action: "read",
      description: "View expenses",
    },
    { resource: "expenses", action: "update", description: "Edit expenses" },
    { resource: "expenses", action: "delete", description: "Delete expenses" },

    // Outlets management
    {
      resource: "outlets",
      action: "manage",
      description: "Create, update, disable outlets and manage outlet settings",
    },

    // Dashboard
    {
      resource: "dashboard",
      action: "read",
      description: "View dashboard overview",
    },

    // Session management
    {
      resource: "sessions",
      action: "read",
      description: "View session list and current session status",
    },
    {
      resource: "sessions",
      action: "manage",
      description: "Open and close business sessions",
    },

    // Cash book
    {
      resource: "cashbook",
      action: "read",
      description: "View daily cash book financial summary",
    },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        resource_action: {
          resource: permission.resource,
          action: permission.action,
        },
      },
      update: {},
      create: permission,
    });
  }

  console.log(`✅ Created ${permissions.length} permissions`);
  return permissions.length;
}
