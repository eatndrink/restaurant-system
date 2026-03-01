import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEFAULT_CATEGORIES = [
  'Restocking',
  'Fuel',
  'Daily Wages',
  'Utilities',
  'Maintenance',
  'Miscellaneous',
]

export async function seedExpenseCategories() {
  console.log('💰 Creating default expense categories...')

  const tenants = await prisma.tenant.findMany({ select: { id: true, name: true } })

  for (const tenant of tenants) {
    for (const name of DEFAULT_CATEGORIES) {
      await prisma.expenseCategory.upsert({
        where: { tenantId_name: { tenantId: tenant.id, name } },
        update: {},
        create: {
          tenantId: tenant.id,
          name,
          isDefault: true,
        },
      })
    }
    console.log(`  ✅ ${tenant.name}: ${DEFAULT_CATEGORIES.length} categories`)
  }

  console.log(`✅ Created expense categories for ${tenants.length} tenants`)
}
