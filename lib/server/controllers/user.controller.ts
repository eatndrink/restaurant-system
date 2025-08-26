import { NextRequest, NextResponse } from 'next/server'

import { 
  createUserSchema, 
  updateUserSchema, 
  userQuerySchema,
  userIdParamSchema,
  assignRoleSchema
} from '@/lib/server/validations/user.schema'
import { 
  createApiResponse, 
  createApiError
} from '@/lib/server/utils/api.utils'
import { UserService } from '@/lib/server/services/user.service'

export const userController = {
  async getUsers(request: NextRequest) {
    try {
      const { searchParams } = new URL(request.url)
      const queryParams = Object.fromEntries(searchParams.entries())
      
      // Parse and validate query parameters
      const validatedParams = userQuerySchema.parse(queryParams)
      
      // Use service to get users
      const result = await UserService.getUsers(validatedParams)
      
      return NextResponse.json(createApiResponse(result, 'Users retrieved successfully'))
    } catch (error: any) {
      console.error('Error getting users:', error)
      return NextResponse.json(
        createApiError('Failed to retrieve users', error.message), 
        { status: 500 }
      )
    }
  },

  async createUser(request: NextRequest) {
    try {
      const body = await request.json()
      const validatedData = createUserSchema.parse(body)
      
      // Use service to create user
      const user = await UserService.createUser(validatedData)
      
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

  async getUserById(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      
      // Use service to get user
      const user = await UserService.getUserById(id)
      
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

  async updateUser(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      const body = await request.json()
      const validatedData = updateUserSchema.parse(body)
      
      // Use service to update user
      const user = await UserService.updateUser(id, validatedData)
      
      return NextResponse.json(createApiResponse(user, 'User updated successfully'))
    } catch (error: any) {
      console.error('Error updating user:', error)
      return NextResponse.json(
        createApiError('Failed to update user', error.message), 
        { status: 400 }
      )
    }
  },

  async deleteUser(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      
      await UserService.deleteUser(id)
      
      return NextResponse.json(createApiResponse(null, 'User deleted successfully'))
    } catch (error: any) {
      console.error('Error deleting user:', error)
      return NextResponse.json(
        createApiError('Failed to delete user', error.message), 
        { status: 500 }
      )
    }
  },

  async assignRole(request: NextRequest, { params }: { params: { id: string } }) {
    try {
      const { id } = userIdParamSchema.parse(params)
      const body = await request.json()
      const { roleId } = assignRoleSchema.parse(body)
      
      const user = await UserService.assignRole(id, roleId)
      
      return NextResponse.json(createApiResponse(user, 'Role assigned successfully'))
    } catch (error: any) {
      console.error('Error assigning role:', error)
      return NextResponse.json(
        createApiError('Failed to assign role', error.message), 
        { status: 400 }
      )
    }
  },

  async removeRole(request: NextRequest, { params }: { params: { id: string; roleId: string } }) {
    try {
      const { id } = userIdParamSchema.parse({ id: params.id })
      const roleId = params.roleId
      
      const user = await UserService.removeRole(id, roleId)
      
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
