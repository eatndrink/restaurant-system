import { PrismaClient } from '@prisma/client'

import { seedPermissions } from './seeds/permissions'
import { seedRoles } from './seeds/roles'
import { seedTenants } from './seeds/tenants'
import { seedUsers } from './seeds/users'
import { seedMenuData } from './seeds/menuData'
import { checkMultiTenantSetup } from './seeds/verification'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting multi-tenant database seeding...\n')

  try {
    // 1. Seed permissions (global)
    await seedPermissions()
    
    // 2. Seed roles (global)
    await seedRoles()
    
    // 3. Create tenants (outlets)
    await seedTenants()
    
    // 4. Create users (super admin + outlet employees)
    await seedUsers()
    
    // 5. Seed sample menu data for each tenant
    await seedMenuData()
    
    console.log('\n🎉 Multi-tenant database seeding completed successfully!')
    
    // 6. Verify everything is set up correctly
    console.log('\n' + '='.repeat(60))
    await checkMultiTenantSetup()
    
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    throw error
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
