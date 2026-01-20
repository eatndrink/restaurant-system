import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function clearDatabase() {
  console.log('🧹 Clearing database...\n')

  try {
    // Delete in order respecting foreign key constraints

    // 1. Order items (depends on orders and products)
    const deletedOrderItems = await prisma.orderItem.deleteMany()
    console.log(`   Deleted ${deletedOrderItems.count} order items`)

    // 2. Orders (depends on tables, tenants, users)
    const deletedOrders = await prisma.order.deleteMany()
    console.log(`   Deleted ${deletedOrders.count} orders`)

    // 3. Tables (depends on tenants)
    const deletedTables = await prisma.table.deleteMany()
    console.log(`   Deleted ${deletedTables.count} tables`)

    // 4. Products (depends on categories)
    const deletedProducts = await prisma.product.deleteMany()
    console.log(`   Deleted ${deletedProducts.count} products`)

    // 5. Categories (depends on tenants)
    const deletedCategories = await prisma.category.deleteMany()
    console.log(`   Deleted ${deletedCategories.count} categories`)

    // 6. Token blacklist (depends on users)
    const deletedTokens = await prisma.tokenBlacklist.deleteMany()
    console.log(`   Deleted ${deletedTokens.count} blacklisted tokens`)

    // 7. Users (has many-to-many with roles, depends on tenants)
    const deletedUsers = await prisma.userProfile.deleteMany()
    console.log(`   Deleted ${deletedUsers.count} users`)

    // 8. Tenant settings (depends on tenants)
    const deletedSettings = await prisma.tenantSettings.deleteMany()
    console.log(`   Deleted ${deletedSettings.count} tenant settings`)

    // 9. Tenants (independent, but other things depend on it)
    const deletedTenants = await prisma.tenant.deleteMany()
    console.log(`   Deleted ${deletedTenants.count} tenants`)

    // 10. Roles (has many-to-many with users and permissions)
    const deletedRoles = await prisma.role.deleteMany()
    console.log(`   Deleted ${deletedRoles.count} roles`)

    // 11. Permissions (independent)
    const deletedPermissions = await prisma.permission.deleteMany()
    console.log(`   Deleted ${deletedPermissions.count} permissions`)

    console.log('\n✅ Database cleared successfully')
  } catch (error) {
    console.error('❌ Error clearing database:', error)
    throw error
  }
}
