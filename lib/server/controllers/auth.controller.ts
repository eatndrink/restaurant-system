import type {
  AdminLoginRequest,
  AssumeTenantRequest,
  ChangePasswordRequest,
  ChangePinRequest,
  StaffLoginRequest,
} from '@/lib/server/validations/auth.schema'
import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse, NextRequest } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { authService, tokenBlacklistService, tenantService } from '@/lib/server/services'
import { logger } from '@/lib/shared/utils/logger'

function setAuthCookies(response: NextResponse, accessToken: string, refreshToken: string) {
  response.cookies.set('access-token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60,
    path: '/'
  })

  response.cookies.set('refresh-token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
    path: '/api/auth'
  })
}

export const authController = {
  async loginStaff(validatedData: StaffLoginRequest) {
    try {
      const loginResult = await authService.validateStaffLogin(validatedData)

      if (!loginResult.success) {
        return NextResponse.json(
          createApiError(loginResult.error!),
          { status: 401 }
        )
      }

      const { user } = loginResult

      const [, { accessToken, refreshToken, accessExpiresAt }, tenantSettings] = await Promise.all([
        authService.markStaffLoginSuccess(user!.id),
        authService.generateTokenPair({
          id: user!.id,
          tenantId: user!.tenantId,
          name: user!.name,
          tenant: user!.tenant,
          roles: user!.roles,
          mustChangePassword: user!.mustChangePassword
        }),
        user!.tenantId
          ? tenantService.getTenantSettings(user!.tenantId)
          : Promise.resolve(null)
      ])

      const userData = authService.toAuthUser(user!)
      const response = NextResponse.json(createApiResponse({
        user: userData,
        tenantSettings,
        token: accessToken,
        expiresAt: accessExpiresAt,
        mustChangePassword: userData.mustChangePassword
      }))

      setAuthCookies(response, accessToken, refreshToken)
      return response
    } catch (error: any) {
      logger.error('Staff login error:', error)
      return NextResponse.json(
        createApiError('Login failed', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async loginAdmin(validatedData: AdminLoginRequest) {
    try {
      const loginResult = await authService.validateAdminLogin(validatedData)

      if (!loginResult.success) {
        return NextResponse.json(
          createApiError(loginResult.error!),
          { status: 401 }
        )
      }

      const { user } = loginResult
      const [, { accessToken, refreshToken, accessExpiresAt }] = await Promise.all([
        authService.markAdminLoginSuccess(user!.id),
        authService.generateTokenPair({
          id: user!.id,
          tenantId: user!.tenantId,
          name: user!.name,
          tenant: user!.tenant,
          roles: user!.roles,
          mustChangePassword: user!.mustChangePassword
        })
      ])

      const userData = authService.toAuthUser(user!)
      const response = NextResponse.json(createApiResponse({
        user: userData,
        tenantSettings: null,
        token: accessToken,
        expiresAt: accessExpiresAt,
        mustChangePassword: userData.mustChangePassword
      }))

      setAuthCookies(response, accessToken, refreshToken)
      return response
    } catch (error: any) {
      logger.error('Admin login error:', error)
      return NextResponse.json(
        createApiError('Login failed', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async changePassword(context: AuthContext, validatedData: ChangePasswordRequest) {
    try {
      if (!context.isSuperAdmin) {
        return NextResponse.json(
          createApiError('Only super admins can change passwords here.'),
          { status: 403 }
        )
      }

      const user = await authService.findUserById(context.userId)

      if (!user || !user.passwordHash) {
        return NextResponse.json(
          createApiError('Invalid credentials'),
          { status: 401 }
        )
      }

      const isCurrentPasswordValid = await authService.verifyPassword(
        user.passwordHash,
        validatedData.currentPassword
      )

      if (!isCurrentPasswordValid) {
        return NextResponse.json(
          createApiError('Current password is incorrect'),
          { status: 401 }
        )
      }

      const updatedUser = await authService.updatePassword(user.id, validatedData)
      const { accessToken, refreshToken, accessExpiresAt } = await authService.generateTokenPair({
        id: updatedUser.id,
        tenantId: updatedUser.tenantId,
        name: updatedUser.name,
        tenant: updatedUser.tenant,
        roles: updatedUser.roles,
        mustChangePassword: updatedUser.mustChangePassword
      })

      const userData = authService.toAuthUser(updatedUser)
      const response = NextResponse.json(createApiResponse({
        user: userData,
        tenantSettings: null,
        token: accessToken,
        expiresAt: accessExpiresAt,
        mustChangePassword: false
      }))

      setAuthCookies(response, accessToken, refreshToken)
      return response
    } catch (error: any) {
      logger.error('Change password error:', error)
      return NextResponse.json(
        createApiError('Password change failed', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async changePin(context: AuthContext, validatedData: ChangePinRequest) {
    try {
      if (!context.tenantId) {
        return NextResponse.json(
          createApiError('Only outlet staff can change PIN here.'),
          { status: 403 }
        )
      }

      const user = await authService.findUserById(context.userId)

      if (!user || !user.pin) {
        return NextResponse.json(
          createApiError('Invalid credentials'),
          { status: 401 }
        )
      }

      const isCurrentPinValid = await authService.verifyPin(
        user.pin,
        validatedData.currentPin
      )

      if (!isCurrentPinValid) {
        return NextResponse.json(
          createApiError('Current PIN is incorrect'),
          { status: 401 }
        )
      }

      const updatedUser = await authService.updatePin(user.id, validatedData)
      const userData = authService.toAuthUser(updatedUser)

      return NextResponse.json(
        createApiResponse(
          { user: userData },
          'PIN updated successfully'
        )
      )
    } catch (error: any) {
      logger.error('Change PIN error:', error)
      return NextResponse.json(
        createApiError('PIN change failed', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async verifyToken(request: NextRequest) {
    try {
      const accessToken = request.cookies.get('access-token')?.value ||
        request.headers.get('authorization')?.substring(7)

      if (!accessToken) {
        return NextResponse.json(
          createApiError('No token provided'),
          { status: 401 }
        )
      }

      const user = await authService.verifyToken(accessToken)

      if (!user) {
        return NextResponse.json(
          createApiError('Invalid token'),
          { status: 401 }
        )
      }

      return NextResponse.json(createApiResponse({
        valid: true,
        user: authService.toAuthUser(user),
        mustChangePassword: user.mustChangePassword
      }))
    } catch {
      return NextResponse.json(
        createApiError('Token verification failed'),
        { status: 401 }
      )
    }
  },

  async refreshToken(request: NextRequest) {
    try {
      const refreshToken = request.cookies.get('refresh-token')?.value ||
        request.headers.get('authorization')?.substring(7)

      if (!refreshToken) {
        return NextResponse.json(
          createApiError('No refresh token provided'),
          { status: 401 }
        )
      }

      const result = await authService.verifyRefreshToken(refreshToken)

      if (!result) {
        return NextResponse.json(
          createApiError('Invalid refresh token'),
          { status: 401 }
        )
      }

      const { user, tokenTenantId } = result

      // Detect assumed tenant: token has a tenantId but the DB user doesn't (super admin assuming a tenant)
      const isAssumedTenant = tokenTenantId !== null && user.tenantId === null

      if (isAssumedTenant) {
        const tenant = await tenantService.getTenantById(tokenTenantId)

        if (tenant && tenant.isActive) {
          const tenantSettings = await tenantService.getTenantSettings(tenant.id)

          const { accessToken, refreshToken: newRefreshToken, accessExpiresAt } = await authService.generateTokenPair({
            id: user.id,
            tenantId: tenant.id,
            name: user.name,
            tenant: {
              id: tenant.id,
              name: tenant.name,
              slug: tenant.slug,
              settings: tenantSettings ? {
                taxRate: tenantSettings.taxRate,
                serviceCharge: tenantSettings.serviceCharge,
                timezone: tenantSettings.timezone,
                enableRealtimeOrders: tenantSettings.enableRealtimeOrders,
                enablePWAPrompt: tenantSettings.enablePWAPrompt,
                enableTableManagement: tenantSettings.enableTableManagement,
                enableExpenseTracking: tenantSettings.enableExpenseTracking,
                enableSelfServiceDisplay: tenantSettings.enableSelfServiceDisplay,
                defaultPrepTime: tenantSettings.defaultPrepTime,
                queueIncrement: tenantSettings.queueIncrement,
                maxQueueAdd: tenantSettings.maxQueueAdd,
                maxWaitTime: tenantSettings.maxWaitTime,
              } : null,
            },
            roles: user.roles,
            mustChangePassword: user.mustChangePassword
          })

          const userData = authService.toAuthUser({
            ...user,
            tenantId: tenant.id,
            tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug },
          })

          const response = NextResponse.json(createApiResponse({
            user: userData,
            tenantSettings,
            token: accessToken,
            expiresAt: accessExpiresAt,
            mustChangePassword: user.mustChangePassword
          }))

          setAuthCookies(response, accessToken, newRefreshToken)
          return response
        }
        // If tenant was deactivated, fall back to regular refresh (tenantId: null)
      }

      // Regular refresh: use user's DB tenant directly (preserves tenant.settings)
      const { accessToken, refreshToken: newRefreshToken, accessExpiresAt } = await authService.generateTokenPair({
        id: user.id,
        tenantId: user.tenantId,
        name: user.name,
        tenant: user.tenant,
        roles: user.roles,
        mustChangePassword: user.mustChangePassword
      })

      const response = NextResponse.json(createApiResponse({
        user: authService.toAuthUser(user),
        token: accessToken,
        expiresAt: accessExpiresAt,
        mustChangePassword: user.mustChangePassword
      }))

      setAuthCookies(response, accessToken, newRefreshToken)
      return response
    } catch {
      return NextResponse.json(
        createApiError('Token refresh failed'),
        { status: 401 }
      )
    }
  },

  async logout(request: NextRequest) {
    try {
      const accessToken = request.cookies.get('access-token')?.value ||
        request.headers.get('authorization')?.substring(7)
      const refreshToken = request.cookies.get('refresh-token')?.value

      if (accessToken || refreshToken) {
        const jwt = await import('jsonwebtoken')

        try {
          if (accessToken) {
            const accessPayload = jwt.verify(accessToken, process.env.JWT_SECRET!) as any
            await tokenBlacklistService.blacklistToken(
              accessToken,
              accessPayload.userId,
              'ACCESS',
              new Date(accessPayload.exp * 1000),
              'User logout'
            )
          }

          if (refreshToken) {
            const refreshPayload = jwt.verify(refreshToken, process.env.JWT_SECRET!) as any
            await tokenBlacklistService.blacklistToken(
              refreshToken,
              refreshPayload.userId,
              'REFRESH',
              new Date(refreshPayload.exp * 1000),
              'User logout'
            )
          }
        } catch {
          logger.debug('Token decode error during logout')
        }
      }

      const response = NextResponse.json(createApiResponse({
        message: 'Logged out successfully'
      }))

      response.cookies.set('access-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0,
        path: '/'
      })

      response.cookies.set('refresh-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0,
        path: '/api/auth'
      })

      return response
    } catch {
      return NextResponse.json(
        createApiError('Logout failed'),
        { status: 500 }
      )
    }
  },

  async assumeTenant(context: AuthContext, validatedData: AssumeTenantRequest) {
    try {
      if (!context.isSuperAdmin) {
        return NextResponse.json(
          createApiError('Only super admins can assume tenant context'),
          { status: 403 }
        )
      }

      const tenant = await tenantService.getTenantById(validatedData.tenantId)

      if (!tenant || !tenant.isActive) {
        return NextResponse.json(
          createApiError('Tenant not found or inactive'),
          { status: 404 }
        )
      }

      const user = await authService.findUserById(context.userId)

      if (!user || !user.isActive) {
        return NextResponse.json(
          createApiError('User not found'),
          { status: 401 }
        )
      }

      const tenantSettings = await tenantService.getTenantSettings(tenant.id)

      const { accessToken, refreshToken, accessExpiresAt } = await authService.generateTokenPair({
        id: user.id,
        tenantId: tenant.id,
        name: user.name,
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          settings: tenantSettings ? {
            taxRate: tenantSettings.taxRate,
            serviceCharge: tenantSettings.serviceCharge,
            timezone: tenantSettings.timezone,
            enableRealtimeOrders: tenantSettings.enableRealtimeOrders,
            enablePWAPrompt: tenantSettings.enablePWAPrompt,
            enableTableManagement: tenantSettings.enableTableManagement,
            enableExpenseTracking: tenantSettings.enableExpenseTracking,
            enableSelfServiceDisplay: tenantSettings.enableSelfServiceDisplay,
            defaultPrepTime: tenantSettings.defaultPrepTime,
            queueIncrement: tenantSettings.queueIncrement,
            maxQueueAdd: tenantSettings.maxQueueAdd,
            maxWaitTime: tenantSettings.maxWaitTime,
          } : null,
        },
        roles: user.roles,
        mustChangePassword: user.mustChangePassword,
      })

      const userData = authService.toAuthUser({
        ...user,
        tenantId: tenant.id,
        tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug },
      })

      const response = NextResponse.json(createApiResponse({
        user: userData,
        tenantSettings,
        token: accessToken,
        expiresAt: accessExpiresAt,
      }))

      setAuthCookies(response, accessToken, refreshToken)
      return response
    } catch (error: any) {
      logger.error('Assume tenant error:', error)
      return NextResponse.json(
        createApiError('Failed to assume tenant context', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async revertTenant(context: AuthContext) {
    try {
      if (!context.isSuperAdmin) {
        return NextResponse.json(
          createApiError('Only super admins can revert tenant context'),
          { status: 403 }
        )
      }

      const user = await authService.findUserById(context.userId)

      if (!user || !user.isActive) {
        return NextResponse.json(
          createApiError('User not found'),
          { status: 401 }
        )
      }

      const { accessToken, refreshToken, accessExpiresAt } = await authService.generateTokenPair({
        id: user.id,
        tenantId: null,
        name: user.name,
        tenant: null,
        roles: user.roles,
        mustChangePassword: user.mustChangePassword,
      })

      const userData = authService.toAuthUser(user)

      const response = NextResponse.json(createApiResponse({
        user: userData,
        tenantSettings: null,
        token: accessToken,
        expiresAt: accessExpiresAt,
      }))

      setAuthCookies(response, accessToken, refreshToken)
      return response
    } catch (error: any) {
      logger.error('Revert tenant error:', error)
      return NextResponse.json(
        createApiError('Failed to revert tenant context', { error: error.message }),
        { status: 500 }
      )
    }
  }
}
