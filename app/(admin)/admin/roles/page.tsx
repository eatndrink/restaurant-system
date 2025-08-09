'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Textarea } from '@heroui/input'
import { 
  Shield, 
  Plus, 
  Pencil as Edit, 
  Trash, 
  Crown,
  Users,
  Check,
  X
} from '@phosphor-icons/react'
import { toast } from '@/lib/client/toast'
import { useRoles, usePermissions, useCreateRole, useUpdateRole, useDeleteRole } from '@/lib/client/queries/role.query'
import type { CreateRoleRequest, UpdateRoleRequest } from '@/lib/shared/validations/role.schema'

// Form schema for the UI
const roleFormSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name too long'),
  description: z.string().max(255, 'Description too long').optional(),
  permissionIds: z.array(z.string()).min(1, 'At least one permission is required')
})

type RoleFormData = z.infer<typeof roleFormSchema>

export default function RoleManagementPage() {
  // API queries
  const { data: roles = [], isLoading: rolesLoading, error: rolesError } = useRoles()
  const { data: permissions = [], isLoading: permissionsLoading } = usePermissions()
  
  // Mutations
  const createRoleMutation = useCreateRole()
  const updateRoleMutation = useUpdateRole()
  const deleteRoleMutation = useDeleteRole()
  
  // Local state
  const [selectedRole, setSelectedRole] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  // React Hook Form
  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: '',
      description: '',
      permissionIds: []
    }
  })

  const { control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = form
  const watchedPermissionIds = watch('permissionIds')

  // Show loading state
  if (rolesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium">Loading roles...</div>
        </div>
      </div>
    )
  }

  // Show error state
  if (rolesError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-danger">Failed to load roles</div>
          <div className="text-sm text-default-500">Please try again later</div>
        </div>
      </div>
    )
  }

  // Group permissions by resource
  const groupedPermissions = permissions.reduce((acc: any, permission: any) => {
    if (!acc[permission.resource]) {
      acc[permission.resource] = []
    }
    acc[permission.resource].push(permission)
    return acc
  }, {})

  const handleCreateRole = () => {
    setSelectedRole(null)
    setIsEditing(false)
    reset({ name: '', description: '', permissionIds: [] })
    setShowForm(true)
  }

  const handleEditRole = (role: any) => {
    setSelectedRole(role)
    setIsEditing(true)
    reset({
      name: role.name,
      description: role.description || '',
      permissionIds: role.permissions?.map((p: any) => p.id) || []
    })
    setShowForm(true)
  }

  const handleSaveRole = handleSubmit(async (formData: RoleFormData) => {
    try {
      // Transform form data to match API schema
      const apiData = {
        name: formData.name,
        description: formData.description,
        isSystem: false, // User-created roles are never system roles
        permissionIds: formData.permissionIds
      }

      if (isEditing) {
        await updateRoleMutation.mutateAsync({ 
          id: selectedRole.id, 
          data: apiData
        })
        toast.success('Role Updated', `${formData.name} has been updated successfully`)
      } else {
        await createRoleMutation.mutateAsync(apiData)
        toast.success('Role Created', `${formData.name} has been created successfully`)
      }
      setShowForm(false)
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to save role')
    }
  })

  const handleDeleteRole = async (role: any) => {
    if (role.isSystem) {
      toast.error('Cannot Delete', 'System roles cannot be deleted')
      return
    }

    if (role._count?.users > 0) {
      toast.error('Cannot Delete', 'Role is assigned to users and cannot be deleted')
      return
    }

    try {
      await deleteRoleMutation.mutateAsync(role.id)
      toast.success('Role Deleted', `${role.name} has been deleted`)
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to delete role')
    }
  }

  const togglePermission = (permissionId: string) => {
    const currentPermissions = watchedPermissionIds
    const isSelected = currentPermissions.includes(permissionId)
    
    if (isSelected) {
      form.setValue('permissionIds', currentPermissions.filter((id: string) => id !== permissionId))
    } else {
      form.setValue('permissionIds', [...currentPermissions, permissionId])
    }
  }

  if (showForm) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                {isEditing ? 'Edit Role' : 'Create New Role'}
              </h1>
              <p className="text-default-500 mt-1">
                Configure role details and assign permissions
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
              <form onSubmit={handleSaveRole} className="space-y-6">
                {/* Basic Info */}
                <div className="space-y-4">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        label="Role Name"
                        placeholder="Enter role name"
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
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        label="Description"
                        placeholder="Enter role description"
                        value={field.value || ''}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        errorMessage={errors.description?.message}
                        isInvalid={!!errors.description}
                      />
                    )}
                  />
                </div>

                {/* Permissions */}
                <div>
                  <h4 className="text-lg font-semibold mb-4">
                    Permissions {errors.permissionIds && (
                      <span className="text-danger text-sm font-normal">
                        - {errors.permissionIds.message}
                      </span>
                    )}
                  </h4>
                  <div className="space-y-4">
                    {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
                      <Card key={resource} className="p-4">
                        <div className="space-y-3">
                          <h5 className="font-medium capitalize">
                            {resource} Management
                          </h5>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {(resourcePermissions as any[]).map((permission) => {
                              const isSelected = watchedPermissionIds.includes(permission.id)
                              
                              return (
                                <Button
                                  key={permission.id}
                                  type="button"
                                  variant={isSelected ? "solid" : "bordered"}
                                  color={isSelected ? "primary" : "default"}
                                  size="sm"
                                  startContent={
                                    isSelected ? <Check size={16} /> : null
                                  }
                                  onPress={() => togglePermission(permission.id)}
                                  className="justify-start"
                                >
                                  {permission.action.charAt(0).toUpperCase() + permission.action.slice(1)}
                                </Button>
                              )
                            })}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    color="primary"
                    startContent={<Check size={20} />}
                    isLoading={isSubmitting || createRoleMutation.isPending || updateRoleMutation.isPending}
                  >
                    {isEditing ? 'Update' : 'Create'} Role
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
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Role Management</h1>
            <p className="text-default-500 mt-1">
              Configure roles and assign permissions to control system access
            </p>
          </div>
          <Button
            color="primary"
            startContent={<Plus size={20} />}
            onPress={handleCreateRole}
          >
            Create Role
          </Button>
        </div>

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role: any) => (
            <Card key={role.id} className="h-full">
              <CardHeader className="flex gap-3">
                <div className={`p-2 rounded-lg ${role.isSystem ? 'bg-warning/10' : 'bg-primary/10'}`}>
                  {role.name === 'Super Admin' ? (
                    <Crown size={24} className="text-warning" />
                  ) : (
                    <Shield size={24} className={role.isSystem ? 'text-warning' : 'text-primary'} />
                  )}
                </div>
                <div className="flex flex-col flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{role.name}</h3>
                    {role.isSystem && (
                      <span className="px-2 py-1 bg-warning/10 text-warning text-xs rounded">
                        System
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-default-500">{role.description}</p>
                </div>
              </CardHeader>
              
              <CardBody className="pt-0">
                <div className="space-y-4">
                  {/* User Count */}
                  <div className="flex items-center gap-2 text-sm">
                    <Users size={16} className="text-default-400" />
                    <span>{role._count?.users || 0} users assigned</span>
                  </div>

                  {/* Permissions Preview */}
                  <div>
                    <div className="text-sm font-medium mb-2">
                      Permissions ({role.permissions?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                      {role.permissions?.slice(0, 6).map((permission: any) => (
                        <span 
                          key={permission.id} 
                          className="px-2 py-1 bg-default-100 text-default-700 text-xs rounded"
                        >
                          {permission.action}
                        </span>
                      ))}
                      {(role.permissions?.length || 0) > 6 && (
                        <span className="px-2 py-1 bg-default-100 text-default-700 text-xs rounded">
                          +{(role.permissions?.length || 0) - 6} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="flat"
                      color="primary"
                      startContent={<Edit size={16} />}
                      onPress={() => handleEditRole(role)}
                      isDisabled={role.name === 'Super Admin'}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="flat"
                      color="danger"
                      startContent={<Trash size={16} />}
                      onPress={() => handleDeleteRole(role)}
                      isDisabled={role.isSystem || (role._count?.users || 0) > 0}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
