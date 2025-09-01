import { ActiveEmployeesQuery } from '@/lib/server/validations/employee.schema'
import { prisma } from '@/lib/server/prisma'

export class EmployeeService {
  /**
   * Get active employees with optional tenant filtering
   */
  static async getActiveEmployees(params: ActiveEmployeesQuery) {
    const { tenantId, includeGlobal, onlyGlobal } = params
    
    let whereClause
    
    if (onlyGlobal) {
      // Super Admin login - ONLY show global users (Super Admin)
      whereClause = {
        isActive: true,
        pin: { not: null },
        tenantId: null, // Only global users
      }
    } else if (includeGlobal) {
      // Include both tenant-specific employees AND global users (Super Admin)
      whereClause = {
        isActive: true,
        pin: { not: null },
        OR: [
          { tenantId: tenantId || null },
          { tenantId: null }, // Global users (Super Admin)
        ],
      }
    } else {
      // Regular tenant-specific employees only
      whereClause = {
        isActive: true,
        pin: { not: null },
        ...(tenantId && { tenantId }),
      }
    }
    
    const employees = await prisma.userProfile.findMany({
      where: whereClause,
      include: {
        roles: true,
        tenant: {
          select: {
            name: true,
            slug: true,
          }
        }
      },
      orderBy: [
        { tenantId: 'asc' }, // Global users first (null tenantId)
        { name: 'asc' }
      ]
    })

    // Format the response
    const formattedEmployees = employees.map((emp: any) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      avatar: emp.avatar,
      tenantId: emp.tenantId,
      tenant: emp.tenant,
      role: emp.roles[0]?.name || 'No Role',
      isGlobal: emp.tenantId === null
    }))

    return formattedEmployees
  }
}
