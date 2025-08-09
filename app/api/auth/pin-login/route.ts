import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import bcrypt from 'bcryptjs'
import { 
  validateRequest, 
  createApiResponse, 
  createApiError
} from '@/lib/server/utils/api.utils'
import { loginCredentialsSchema } from '@/lib/shared/validations'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validation = validateRequest(loginCredentialsSchema, body)
    
    if (!validation.success) {
      return NextResponse.json(
        createApiError('Invalid request data', validation.errors),
        { status: 400 }
      )
    }

    const { userId, pin, tenantId } = validation.data!

    console.log('🔐 PIN Login attempt:', { userId, tenantId })

    // Find user with roles and permissions
    const user = await prisma.userProfile.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            permissions: true
          }
        },
        tenant: true
      }
    })

    if (!user) {
      console.log('❌ User not found:', userId)
      return NextResponse.json(
        createApiError('Invalid credentials'),
        { status: 401 }
      )
    }

    if (!user.isActive) {
      console.log('❌ User inactive:', userId)
      return NextResponse.json(
        createApiError('Account is inactive'),
        { status: 401 }
      )
    }

    // Verify PIN
    if (!user.pin || !await bcrypt.compare(pin, user.pin)) {
      console.log('❌ Invalid PIN for user:', userId)
      return NextResponse.json(
        createApiError('Invalid credentials'),
        { status: 401 }
      )
    }

    // Verify tenant access (if tenantId is provided)
    if (tenantId && user.tenantId !== tenantId) {
      console.log('❌ Tenant access denied:', { userTenant: user.tenantId, requestedTenant: tenantId })
      return NextResponse.json(
        createApiError('Access denied for this outlet'),
        { status: 403 }
      )
    }

    console.log('✅ PIN login successful for:', user.name)

    // Update last login
    await prisma.userProfile.update({
      where: { id: userId },
      data: { 
        lastLoginAt: new Date(),
        pinExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    })

    // Format user data for response
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      tenantId: user.tenantId,
      tenant: user.tenant,
      roles: user.roles.map(role => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions.map(permission => ({
          id: permission.id,
          resource: permission.resource,
          action: permission.action
        }))
      }))
    }

    return NextResponse.json(createApiResponse({ 
      user: userData,
      token: `mock-token-${user.id}`, // TODO: Generate real JWT token
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }))

  } catch (error: any) {
    console.error('❌ PIN login error:', error)
    return NextResponse.json(
      createApiError('Login failed', { error: error.message }),
      { status: 500 }
    )
  }
}
