import type { AuthContext } from '@/lib/server/middleware/auth.middleware'

import { NextResponse } from 'next/server'

import {
  userIdParamSchema,
  type CreateUserRequest,
  type UpdateUserRequest,
  type UserQuery
} from '@/lib/server/validations/user.schema'
import {
  createApiResponse,
  createApiError
} from '@/lib/server/utils/api.utils'
import { userService } from '@/lib/server/services/user.service'

export const userController = {
  async getUsers(queryParams: UserQuery, _context: AuthContext) {
    try {
      const result = await userService.getUsers(queryParams)

      return NextResponse.json(createApiResponse(result, 'Users retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting users:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve users', error.message),
        { status: 500 }
      )
    }
  },

  async createUser(validatedData: CreateUserRequest, context: AuthContext) {
    try {
      // Data is already validated in the route
      // Use service to create user
      const user = await userService.createUser(validatedData, context.userId)
      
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
  },

  async getUserById(_context: AuthContext, params: { id: string }) {
    try {
      const { id } = userIdParamSchema.parse(params)

      const user = await userService.getUserById(id)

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
  },

  async updateUser(id: string, validatedData: UpdateUserRequest, context: AuthContext) {
    try {
      // Data is already validated in the route
      // Use service to update user
      const user = await userService.updateUser(id, validatedData, context.userId)
      
      return NextResponse.json(createApiResponse(user, 'User updated successfully'))
    } catch (error: any) {
      console.error('Error updating user:', error)
      return NextResponse.json(
        createApiError('Failed to update user', error.message), 
        { status: 400 }
      )
    }
  },

  async deleteUser(_context: AuthContext, params: { id: string }) {
    try {
      const { id } = userIdParamSchema.parse(params)

      await userService.deleteUser(id)

      return NextResponse.json(createApiResponse(null, 'User deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting user:', error)
      return NextResponse.json(
        createApiError('Failed to delete user', error.message),
        { status: 500 }
      )
    }
  },

  async assignRole(userId: string, roleId: string, _context: AuthContext) {
    try {
      const user = await userService.assignRole(userId, roleId)

      return NextResponse.json(createApiResponse(user, 'Role assigned successfully'))
    } catch (error: any) {
      console.error('Error assigning role:', error)
      return NextResponse.json(
        createApiError('Failed to assign role', error.message),
        { status: 400 }
      )
    }
  },

  async removeRole(userId: string, roleId: string, _context: AuthContext) {
    try {
      const user = await userService.removeRole(userId, roleId)

      return NextResponse.json(createApiResponse(user, 'Role removed successfully'))
    } catch (error: any) {
      console.error('Error removing role:', error)
      return NextResponse.json(
        createApiError('Failed to remove role', error.message),
        { status: 400 }
      )
    }
  }
}
