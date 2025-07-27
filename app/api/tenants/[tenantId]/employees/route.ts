import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ tenantId: string }> }
) {
  try {
    const { tenantId } = await context.params

    const employees = await prisma.userProfile.findMany({
      where: {
        tenantId: tenantId,
        isActive: true,
      },
      include: {
        roles: {
          select: {
            name: true,
          }
        }
      },
      orderBy: {
        name: 'asc',
      },
    })

    // Format the response to match the Employee interface
    const formattedEmployees = employees.map((emp: any) => ({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      avatar: emp.avatar,
      role: emp.roles[0]?.name || 'Employee',
      tenantId: tenantId,
      position: null, // We can add position field to UserProfile later if needed
      isActive: emp.isActive,
    }))

    return NextResponse.json(formattedEmployees)
  } catch (error) {
    console.error('Failed to fetch tenant employees:', error)
    return NextResponse.json(
      { message: 'Failed to fetch employees' },
      { status: 500 }
    )
  }
}
