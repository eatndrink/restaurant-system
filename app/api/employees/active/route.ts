import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 API: Fetching active employees...')
    
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')
    
    console.log('🔍 API: Tenant filter:', tenantId)
    
    const whereClause = {
      isActive: true,
      pin: { not: null }, // Only users with PINs (employees)
      ...(tenantId && { tenantId }),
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
      orderBy: {
        name: 'asc'
      }
    })

    console.log('✅ API: Found employees:', employees.length)

    const formattedEmployees = employees.map((emp: any) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      avatar: emp.avatar,
      tenantId: emp.tenantId,
      tenant: emp.tenant,
      role: emp.roles[0]?.name || 'No Role'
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
