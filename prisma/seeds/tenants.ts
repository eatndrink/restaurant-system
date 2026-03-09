import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function seedTenants() {
  console.log('🏢 Creating tenants (outlets)...')

  const tenants = [
    {
      name: 'RFC Downtown',
      slug: 'rfc-downtown',
      loginCode: 'DWTN01',
      address: '123 Main Street, Downtown',
      phone: '+92-300-1234567',
      isActive: true
    },
    {
      name: 'RFC Mall Road',
      slug: 'rfc-mall',
      loginCode: 'MALL01',
      address: 'Mall Road, Shopping Plaza, 2nd Floor',
      phone: '+92-300-7654321',
      isActive: true
    }
  ]

  for (const tenantData of tenants) {
    const tenant = await prisma.tenant.upsert({
      where: { slug: tenantData.slug },
      update: tenantData,
      create: tenantData
    })

    // Create default settings for each tenant
    await prisma.tenantSettings.upsert({
      where: { tenantId: tenant.id },
      update: {},
      create: {
        tenantId: tenant.id,
        currency: 'PKR',
        taxRate: 0.17, // 17% GST
        serviceCharge: 0.05, // 5% service charge
        autoLogoutMins: 480, // 8 hours
        requirePinDaily: true,
        receiptHeader: `Welcome to ${tenant.name}`,
        receiptFooter: 'Thank you for dining with us!'
      }
    })

    console.log(`✅ Created tenant: ${tenant.name}`)
  }

  console.log(`✅ Created ${tenants.length} tenants with settings`)
  return tenants.length
}
