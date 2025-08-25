import type { LoginCredentials } from '@/lib/server/validations/auth.schema'

import { NextResponse } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { validateLogin, updateLastLogin, generateToken } from '@/lib/server/services/auth.service'

export class AuthController {
  static async loginWithPin(validatedData: LoginCredentials) {
    try {
      const { userId, tenantId } = validatedData

      console.log('🔐 PIN Login attempt:', { userId, tenantId })

      // Use service to validate login
      const loginResult = await validateLogin(validatedData)

      if (!loginResult.success) {
        console.log('❌ Login failed:', loginResult.error)
        return NextResponse.json(
          createApiError(loginResult.error!),
          { status: 401 }
        )
      }

      const { user } = loginResult

      console.log('✅ PIN login successful for:', user!.name)

      // Update last login via service
      await updateLastLogin(userId)

      // Generate token via service
      const token = await generateToken(userId)

      // Format user data for response - only send necessary fields
      const userData = {
        id: user!.id,
        name: user!.name,
        email: user!.email,
        avatar: user!.avatar,
        tenantId: user!.tenantId,
        tenant: user!.tenant ? {
          id: user!.tenant.id,
          name: user!.tenant.name,
          slug: user!.tenant.slug
        } : null,
        roles: user!.roles.map(role => ({
          id: role.id,
          name: role.name,
          permissions: role.permissions.map(permission => ({
            resource: permission.resource,
            action: permission.action
          }))
        }))
      }

      return NextResponse.json(createApiResponse({ 
        user: userData,
        token,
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
}
