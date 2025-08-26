import { prisma } from '@/lib/server/prisma'

export class TenantService {
  /**
   * Get all active tenants (simple list)
   */
  static async getActiveTenants() {
    return await prisma.tenant.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
    })
  }
}
