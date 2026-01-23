import type { LoginCredentials } from '@/lib/server/validations/auth.schema'
import type { AuthUser } from '@/lib/shared/types/user'

import { NextResponse, NextRequest } from 'next/server'

import { createApiResponse, createApiError } from '@/lib/server/utils/api.utils'
import { authService, tokenBlacklistService } from '@/lib/server/services'
import { logger } from '@/lib/shared/utils/logger'

export const authController = {
  async loginWithPin(validatedData: LoginCredentials) {
    try {
      const { userId, tenantId } = validatedData

      logger.info('🔐 PIN Login attempt:', { userId, tenantId })

      // Use service to validate login
      const loginResult = await authService.validateLogin(validatedData)

      if (!loginResult.success) {
        logger.info('❌ Login failed:', loginResult.error)
        return NextResponse.json(
          createApiError(loginResult.error!),
          { status: 401 }
        )
      }

      const { user } = loginResult

      logger.info('✅ PIN login successful for:', user!.name)

      // OPTIMIZATION: Run updateLastLogin and generateTokenPair in PARALLEL
      // Pass full user with roles/permissions to embed in JWT
      const [, { accessToken, refreshToken, accessExpiresAt }] = await Promise.all([
        authService.updateLastLogin(userId),
        authService.generateTokenPair({
          id: user!.id,
          tenantId: user!.tenantId,
          name: user!.name,
          tenant: user!.tenant,
          roles: user!.roles
        })
      ])

      // Format user data - MUST match AuthUser type from @/lib/shared/types/user
      const userData: AuthUser = {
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
            id: permission.id,
            resource: permission.resource,
            action: permission.action
          }))
        }))
      }

      // Create response with httpOnly cookies
      const responseData = {
        user: userData,
        token: accessToken,
        expiresAt: accessExpiresAt
      }

      const response = NextResponse.json(createApiResponse(responseData))

      // Set httpOnly cookies for secure token storage
      response.cookies.set('access-token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60, // 15 minutes
        path: '/'
      })

      response.cookies.set('refresh-token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/api/auth'
      })

      return response

    } catch (error: any) {
      logger.error('❌ PIN login error:', error)
      return NextResponse.json(
        createApiError('Login failed', { error: error.message }),
        { status: 500 }
      )
    }
  },

  async verifyToken(request: NextRequest) {
    try {
      // Get access token from httpOnly cookie (preferred) or Authorization header (fallback)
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
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          tenantId: user.tenantId,
          tenant: user.tenant,
          roles: user.roles
        }
      }))
    } catch (error: any) {
      console.error('❌ Token verification error:', error)
      return NextResponse.json(
        createApiError('Token verification failed'),
        { status: 401 }
      )
    }
  },

  async refreshToken(request: NextRequest) {
    try {
      // Get refresh token from httpOnly cookie (preferred) or Authorization header (fallback)
      const refreshToken = request.cookies.get('refresh-token')?.value || 
                          request.headers.get('authorization')?.substring(7)
      
      if (!refreshToken) {
        return NextResponse.json(
          createApiError('No refresh token provided'),
          { status: 401 }
        )
      }

      // Verify refresh token specifically
      const user = await authService.verifyRefreshToken(refreshToken)

      if (!user) {
        return NextResponse.json(
          createApiError('Invalid refresh token'),
          { status: 401 }
        )
      }

      // Generate new token pair
      const { accessToken, refreshToken: newRefreshToken, accessExpiresAt } = await authService.generateTokenPair(user.id)

      // Format user data - MUST match AuthUser type from @/lib/shared/types/user
      const userData: AuthUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        tenantId: user.tenantId,
        tenant: user.tenant ? {
          id: user.tenant.id,
          name: user.tenant.name,
          slug: user.tenant.slug
        } : null,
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

      // Create response with new tokens
      const response = NextResponse.json(createApiResponse({
        user: userData,
        token: accessToken, // Match LoginResponse interface
        expiresAt: accessExpiresAt
      }))

      // Set new httpOnly cookies
      response.cookies.set('access-token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60, // 15 minutes
        path: '/'
      })

      response.cookies.set('refresh-token', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/api/auth'
      })

      return response
    } catch (error: any) {
      console.error('❌ Token refresh error:', error)
      return NextResponse.json(
        createApiError('Token refresh failed'),
        { status: 401 }
      )
    }
  },

  async logout(request: NextRequest) {
    try {
      // Get tokens from cookies and headers
      const accessToken = request.cookies.get('access-token')?.value || 
                         request.headers.get('authorization')?.substring(7)
      const refreshToken = request.cookies.get('refresh-token')?.value

      // Blacklist tokens for immediate revocation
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
          // If tokens are invalid, that's fine - they're being logged out anyway
          console.log('Token decode error during logout (expected for invalid tokens)')
        }
      }

      // Create response
      const response = NextResponse.json(createApiResponse({
        message: 'Logged out successfully'
      }))

      // Clear httpOnly cookies
      response.cookies.set('access-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0, // Expire immediately
        path: '/'
      })

      response.cookies.set('refresh-token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 0, // Expire immediately
        path: '/api/auth'
      })

      return response
    } catch (error: any) {
      console.error('❌ Logout error:', error)
      return NextResponse.json(
        createApiError('Logout failed'),
        { status: 500 }
      )
    }
  }
}
