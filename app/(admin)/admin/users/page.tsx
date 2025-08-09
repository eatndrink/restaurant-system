'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Select, SelectItem } from '@heroui/select'
import { Avatar } from '@heroui/avatar'
import { Switch } from '@heroui/switch'
import { 
  Users, 
  Plus, 
  Pencil as Edit, 
  Trash, 
  Crown,
  X,
  Check
} from '@phosphor-icons/react'
import { toast } from '@/lib/client/toast'
import { useAuthStore } from '@/lib/client/stores/auth.store'
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'
import { useTenants } from '@/lib/client/queries/tenant.query'
import type { CreateUserRequest, UpdateUserRequest } from '@/lib/shared/validations/user.schema'

// Form schema for the UI (simplified from the API schema)
const userFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  tenantId: z.string().optional(),
  roleIds: z.array(z.string()).min(1, 'At least one role is required'),
  isActive: z.boolean()
})

type UserFormData = z.infer<typeof userFormSchema>

export default function UserManagementPage() {
  const { isSuperAdmin } = useAuthStore()
  
  // API queries
  const { data: users = [], isLoading: usersLoading, error: usersError } = useUsers()
  const { data: roles = [] } = useRoles()
  const { data: tenants = [] } = useTenants()
  
  // Mutations
  const createUserMutation = useCreateUser()
  const updateUserMutation = useUpdateUser()
  const deleteUserMutation = useDeleteUser()
  
  // Local state
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  // React Hook Form
  const form = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: '',
      email: '',
      tenantId: undefined,
      roleIds: [],
      isActive: true
    }
  })

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = form

  // Loading state
  if (usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium">Loading users...</div>
        </div>
      </div>
    )
  }

  // Error state
  if (usersError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-danger">Failed to load users</div>
          <div className="text-sm text-default-500">Please try again later</div>
        </div>
      </div>
    )
  }

  const handleCreateUser = () => {
    setSelectedUser(null)
    setIsEditing(false)
    reset({
      name: '',
      email: '',
      tenantId: undefined,
      roleIds: [],
      isActive: true
    })
    setShowForm(true)
  }

  const handleEditUser = (user: any) => {
    setSelectedUser(user)
    setIsEditing(true)
    reset({
      name: user.name,
      email: user.email,
      tenantId: user.tenantId || undefined,
      roleIds: user.roles?.map((r: any) => r.id) || [],
      isActive: user.isActive
    })
    setShowForm(true)
  }

  const handleSaveUser = handleSubmit(async (formData: UserFormData) => {
    try {
      if (isEditing) {
        await updateUserMutation.mutateAsync({ 
          id: selectedUser.id, 
          data: formData as UpdateUserRequest 
        })
        toast.success('User Updated', `${formData.name} has been updated successfully`)
      } else {
        await createUserMutation.mutateAsync(formData as CreateUserRequest)
        toast.success('User Created', `${formData.name} has been created successfully`)
      }
      setShowForm(false)
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to save user')
    }
  })

  const handleToggleUserStatus = async (user: any) => {
    if (user.roles?.some((role: any) => role.name === 'Super Admin')) {
      toast.error('Cannot Disable', 'Super Admin cannot be disabled')
      return
    }

    try {
      await updateUserMutation.mutateAsync({ 
        id: user.id, 
        data: { isActive: !user.isActive } 
      })
      toast.success(
        'User Status Updated', 
        `${user.name} has been ${user.isActive ? 'disabled' : 'enabled'}`
      )
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to update user status')
    }
  }

  const handleDeleteUser = async (user: any) => {
    if (user.roles?.some((role: any) => role.name === 'Super Admin')) {
      toast.error('Cannot Delete', 'Super Admin cannot be deleted')
      return
    }

    try {
      await deleteUserMutation.mutateAsync(user.id)
      toast.success('User Deleted', `${user.name} has been deleted`)
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to delete user')
    }
  }

  const formatLastLogin = (date: Date | string | null) => {
    if (!date) return 'Never'
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(dateObj)
  }

  const isPinExpired = (expiresAt: Date | string | null) => {
    if (!expiresAt) return false
    const dateObj = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt
    return new Date() > dateObj
  }

  if (showForm) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {isEditing ? 'Edit User' : 'Create New User'}
            </h1>
            <p className="text-default-500 mt-1">
              Configure user details and assign roles
            </p>
          </div>
          <Button
            variant="light"
            startContent={<X size={20} />}
            onPress={() => setShowForm(false)}
          >
            Cancel
          </Button>
        </div>

        {/* Form */}
        <Card>
          <CardBody className="space-y-6 p-6">
            <form onSubmit={handleSaveUser} className="space-y-4">
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input
                    label="Full Name"
                    placeholder="Enter user's full name"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    isRequired
                    errorMessage={errors.name?.message}
                    isInvalid={!!errors.name}
                  />
                )}
              />
              
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    label="Email Address"
                    placeholder="Enter email address"
                    type="email"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    isRequired
                    errorMessage={errors.email?.message}
                    isInvalid={!!errors.email}
                  />
                )}
              />

              {/* Tenant Selection - Only for Super Admin */}
              {isSuperAdmin() && (
                <Controller
                  name="tenantId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Outlet Assignment"
                      placeholder="Select outlet (leave empty for global access)"
                      selectedKeys={field.value ? [field.value] : []}
                      onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string
                        field.onChange(selected || undefined)
                      }}
                      errorMessage={errors.tenantId?.message}
                      isInvalid={!!errors.tenantId}
                    >
                      {tenants.map((tenant: any) => (
                        <SelectItem key={tenant.id}>
                          {tenant.name}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                />
              )}

              <Controller
                name="roleIds"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Role Assignment"
                    placeholder="Select user role"
                    selectedKeys={field.value}
                    onSelectionChange={(keys) => {
                      field.onChange(Array.from(keys) as string[])
                    }}
                    selectionMode="multiple"
                    isRequired
                    errorMessage={errors.roleIds?.message}
                    isInvalid={!!errors.roleIds}
                  >
                    {roles.map((role: any) => (
                      <SelectItem 
                        key={role.id}
                        isDisabled={role.name === 'Super Admin' && !isSuperAdmin()}
                      >
                        {role.name}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              />

              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium">Account Status</h4>
                      <p className="text-xs text-default-500">
                        Inactive users cannot login to the system
                      </p>
                    </div>
                    <Switch
                      isSelected={field.value}
                      onValueChange={field.onChange}
                      color="success"
                    />
                  </div>
                )}
              />

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  color="primary"
                  startContent={<Check size={20} />}
                  isLoading={isSubmitting || createUserMutation.isPending || updateUserMutation.isPending}
                >
                  {isEditing ? 'Update' : 'Create'} User
                </Button>
                <Button
                  type="button"
                  variant="light"
                  onPress={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-default-500 mt-1">
            Manage employee accounts and role assignments
          </p>
        </div>
        <Button
          color="primary"
          startContent={<Plus size={20} />}
          onPress={handleCreateUser}
        >
          Add User
        </Button>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">All Users ({users.length})</h3>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-default-50">
                <tr>
                  <th className="text-left p-4 font-medium">User</th>
                  <th className="text-left p-4 font-medium">Role</th>
                  <th className="text-left p-4 font-medium">Outlet</th>
                  <th className="text-left p-4 font-medium">Last Login</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-left p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user.id} className="border-b border-divider">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={user.avatar || undefined}
                          name={user.name}
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{user.name}</span>
                            {user.roles?.some((role: any) => role.name === 'Super Admin') && (
                              <Crown size={16} className="text-warning" />
                            )}
                          </div>
                          <span className="text-sm text-default-500">{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {user.roles?.map((role: any) => (
                          <span 
                            key={role.id}
                            className={`px-2 py-1 text-xs rounded ${
                              role.name === 'Super Admin' 
                                ? 'bg-warning/10 text-warning' 
                                : 'bg-primary/10 text-primary'
                            }`}
                          >
                            {role.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      {user.tenant ? (
                        <span className="text-sm">{user.tenant.name}</span>
                      ) : (
                        <span className="text-sm text-default-400 italic">Global Access</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        <div>{formatLastLogin(user.lastLoginAt)}</div>
                        {user.pinExpiresAt && (
                          <div className={`text-xs ${
                            isPinExpired(user.pinExpiresAt) 
                              ? 'text-danger' 
                              : 'text-default-400'
                          }`}>
                            PIN {isPinExpired(user.pinExpiresAt) ? 'expired' : 'expires'} {
                              new Date(user.pinExpiresAt).toLocaleDateString()
                            }
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          user.isActive ? 'bg-success' : 'bg-default-300'
                        }`} />
                        <span className="text-sm">
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="flat"
                          color="primary"
                          startContent={<Edit size={16} />}
                          onPress={() => handleEditUser(user)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="flat"
                          color={user.isActive ? "warning" : "success"}
                          onPress={() => handleToggleUserStatus(user)}
                          isDisabled={user.roles?.some((role: any) => role.name === 'Super Admin')}
                          isLoading={updateUserMutation.isPending}
                        >
                          {user.isActive ? 'Disable' : 'Enable'}
                        </Button>
                        <Button
                          size="sm"
                          variant="flat"
                          color="danger"
                          startContent={<Trash size={16} />}
                          onPress={() => handleDeleteUser(user)}
                          isDisabled={user.roles?.some((role: any) => role.name === 'Super Admin')}
                          isLoading={deleteUserMutation.isPending}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}