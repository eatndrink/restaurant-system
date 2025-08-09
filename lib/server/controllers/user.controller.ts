import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { 
  createUserSchema, 
  updateUserSchema, 
  userQuerySchema,
  userIdParamSchema,
  assignRoleSchema,
  changeUserPinSchema
} from '@/lib/shared/validations/user.schema'
import { 
  createApiResponse, 
  createApiError
} from '@/lib/shared/validations'
import bcrypt from 'bcryptjs'

export class UserController {
  static async getUsers(request: NextRequest) {
    try {
      const { searchParams } = new URL(request.url)
      const queryParams = Object.fromEntries(searchParams.entries())
      
      // Parse and validate query parameters
      const { tenantId, includeGlobal, page = 1, limit = 10, search, roleId, isActive } = userQuerySchema.parse(queryParams)
      
      // Build where clause based on parameters
      const whereClause: any = {}
      
      if (includeGlobal === true) {
        // Super admin can see all users
        if (tenantId) {
          whereClause.OR = [
            { tenantId: null }, // Global users
            { tenantId: tenantId } // Tenant-specific users
          ]
        }
        // If no tenantId provided, return all users (super admin view)
      } else if (tenantId) {
        whereClause.tenantId = tenantId
      } else {
        // Regular user without tenantId should only see their own data
        whereClause.tenantId = { not: null }
      }
      
      // Add search filter
      if (search) {
        whereClause.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }
      
      // Add role filter
      if (roleId) {
        whereClause.roles = {
          some: { id: roleId }
        }
      }
      
      // Add active filter
      if (isActive !== undefined) {
        whereClause.isActive = isActive
      }
      
      const users = await prisma.userProfile.findMany({
        where: whereClause,
        include: {
          roles: {
            include: {
              permissions: true
            }
          },
          tenant: true
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      })
      
      // Get total count for pagination
      const total = await prisma.userProfile.count({ where: whereClause })
      
      return NextResponse.json(createApiResponse({
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }, 'Users retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting users:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve users', error.message), 
        { status: 500 }
      )
    }
  }

  static async createUser(request: NextRequest) {
    try {
      const body = await request.json()
      const validatedData = createUserSchema.parse(body)
      
      // Hash PIN if provided
      let hashedPin: string | undefined
      if (validatedData.pin) {
        hashedPin = await bcrypt.hash(validatedData.pin, 12)
      }
      
      // Create user with roles
      const user = await prisma.userProfile.create({
        data: {
          name: validatedData.name,
          email: validatedData.email,
          pin: hashedPin,
          tenantId: validatedData.tenantId,
          roles: {
            connect: validatedData.roleIds.map(id => ({ id }))
          }
        },
        include: {
          roles: {
            include: {
              permissions: true
            }
          },
          tenant: true
        }
      })
      
      return NextResponse.json(
        createApiResponse(user, 'User created successfully'), 
        { status: 201 }
      )
    } catch (error: any) {
      console.error('Error creating user:', error)
      return NextResponse.json(
        createApiError('Failed to create user', error.message), 
        { status: 400 }
      )
    }
  }

  static async getUserById(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      
      const user = await prisma.userProfile.findUnique({
        where: { id },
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
        return NextResponse.json(
          createApiError('User not found'), 
          { status: 404 }
        )
      }
      
      return NextResponse.json(createApiResponse(user, 'User retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting user:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve user', error.message), 
        { status: 500 }
      )
    }
  }

  static async updateUser(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      const body = await request.json()
      const validatedData = updateUserSchema.parse(body)
      
      // Hash PIN if provided
      let hashedPin: string | undefined
      if (validatedData.pin) {
        hashedPin = await bcrypt.hash(validatedData.pin, 12)
      }
      
      const updateData: any = {
        name: validatedData.name,
        email: validatedData.email,
        tenantId: validatedData.tenantId,
        isActive: validatedData.isActive
      }
      
      if (hashedPin) {
        updateData.pin = hashedPin
      }
      
      // Handle role updates
      if (validatedData.roleIds) {
        updateData.roles = {
          set: validatedData.roleIds.map(roleId => ({ id: roleId }))
        }
      }
      
      const user = await prisma.userProfile.update({
        where: { id },
        data: updateData,
        include: {
          roles: {
            include: {
              permissions: true
            }
          },
          tenant: true
        }
      })
      
      return NextResponse.json(createApiResponse(user, 'User updated successfully'))
    } catch (error: any) {
      console.error('Error updating user:', error)
      return NextResponse.json(
        createApiError('Failed to update user', error.message), 
        { status: 400 }
      )
    }
  }

  static async deleteUser(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      
      await prisma.userProfile.delete({
        where: { id }
      })
      
      return NextResponse.json(createApiResponse(null, 'User deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting user:', error)
      return NextResponse.json(
        createApiError('Failed to delete user', error.message), 
        { status: 500 }
      )
    }
  }

  static async assignRole(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      const body = await request.json()
      const { roleId } = assignRoleSchema.parse(body)
      
      const user = await prisma.userProfile.update({
        where: { id },
        data: {
          roles: {
            connect: { id: roleId }
          }
        },
        include: {
          roles: {
            include: {
              permissions: true
            }
          }
        }
      })
      
      return NextResponse.json(createApiResponse(user, 'Role assigned successfully'))
    } catch (error: any) {
      console.error('Error assigning role:', error)
      return NextResponse.json(
        createApiError('Failed to assign role', error.message), 
        { status: 400 }
      )
    }
  }

  static async removeRole(request: NextRequest, { params }: { params: { id: string; roleId: string } }) {
    try {
      const { id } = userIdParamSchema.parse({ id: params.id })
      const roleId = params.roleId // roleId from URL params
      
      const user = await prisma.userProfile.update({
        where: { id },
        data: {
          roles: {
            disconnect: { id: roleId }
          }
        },
        include: {
          roles: {
            include: {
              permissions: true
            }
          }
        }
      })
      
      return NextResponse.json(createApiResponse(user, 'Role removed successfully'))
    } catch (error: any) {
      console.error('Error removing role:', error)
      return NextResponse.json(
        createApiError('Failed to remove role', error.message), 
        { status: 400 }
      )
    }
  }

  static async changePin(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      const body = await request.json()
      const { currentPin, newPin } = changeUserPinSchema.parse(body)
      
      // Get current user
      const user = await prisma.userProfile.findUnique({
        where: { id }
      })
      
      if (!user) {
        return NextResponse.json(
          createApiError('User not found'), 
          { status: 404 }
        )
      }
      
      // Verify current PIN
      if (user.pin && !(await bcrypt.compare(currentPin, user.pin))) {
        return NextResponse.json(
          createApiError('Current PIN is incorrect'), 
          { status: 400 }
        )
      }
      
      // Hash and update new PIN
      const hashedPin = await bcrypt.hash(newPin, 12)
      
      await prisma.userProfile.update({
        where: { id },
        data: { pin: hashedPin }
      })
      
      return NextResponse.json(createApiResponse(null, 'PIN updated successfully'))
    } catch (error: any) {
      console.error('Error changing PIN:', error)
      return NextResponse.json(
        createApiError('Failed to change PIN', error.message), 
        { status: 400 }
      )
    }
  }
}
