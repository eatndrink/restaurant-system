import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const tenants = await prisma.tenant.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(tenants)
  } catch (error) {
    console.error('Failed to fetch tenants:', error)
    return NextResponse.json(
      { message: 'Failed to fetch tenants' },
      { status: 500 }
    )
  }
}
