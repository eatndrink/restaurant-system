import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 API: Fetching active employees...')
    
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')
    const includeGlobal = searchParams.get('includeGlobal') === 'true'
    
    console.log('🔍 API: Tenant filter:', tenantId, 'Include Global:', includeGlobal)
    
    let whereClause
    
    if (includeGlobal) {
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

    console.log('✅ API: Found employees:', employees.length)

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

    return NextResponse.json(formattedEmployees)
  } catch (error: any) {
    console.error('❌ API Error fetching employees:', error)
    console.error('❌ API Error details:', {
      message: error.message,
      code: error.code,
      clientVersion: error.clientVersion
    })
    return NextResponse.json(
      { error: 'Failed to fetch employees', details: error.message },
      { status: 500 }
    )
  }
}
