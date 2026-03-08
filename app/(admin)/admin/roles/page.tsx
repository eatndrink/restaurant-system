'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@heroui/button'
import { Card, CardBody, CardHeader } from '@heroui/card'
import {
  ShieldIcon as Shield,
  PlusIcon as Plus,
  PencilIcon as Edit,
  TrashIcon as Trash,
  CrownIcon as Crown,
  UsersIcon as Users,
} from '@phosphor-icons/react'

import { RolesPageSkeleton } from './components/roles-page-skeleton'
import AddRoleModal from './components/add-role-modal'
import EditRoleModal from './components/edit-role-modal'
import RoleConfirmationModals from './components/role-confirmation-modals'

import { PermissionGate } from '@/components/auth/PermissionGate'
import { PermissionDeniedState } from '@/components/auth/PermissionDeniedState'
import { usePermissions } from '@/lib/client/hooks/usePermissions'
import { useRoles, useDeleteRole } from '@/lib/client/queries/role.query'

export default function RoleManagementPage() {
  return (
    <PermissionGate
      permission="roles.read"
      fallback={
        <PermissionDeniedState
          title="Roles unavailable"
          description="You need role read access to view and manage role definitions."
        />
      }
    >
      <RoleManagementPageContent />
    </PermissionGate>
  )
}

function RoleManagementPageContent() {
  const { hasPermission } = usePermissions()
  const canCreateRole = hasPermission('roles.create')
  const canUpdateRole = hasPermission('roles.update')
  const canDeleteRole = hasPermission('roles.delete')

  // State for modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<any>(null)

  // Confirmation states
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | null
    role: any | null
  }>({ type: null, role: null })

  // Use real data
  const { data: roles = [], isLoading, error } = useRoles()
  const deleteRoleMutation = useDeleteRole()

  // Modal handlers
  const handleCreateRole = useCallback(() => {
    setIsAddModalOpen(true)
  }, [])

  const handleEditRole = useCallback((role: any) => {
    setSelectedRole(role)
    setIsEditModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setSelectedRole(null)
  }, [])

  const handleModalSuccess = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setSelectedRole(null)
  }, [])

  // Action handlers with confirmation
  const handleDeleteRoleClick = useCallback((role: any) => {
    setConfirmAction({ type: 'delete', role })
  }, [])

  const handleConfirmedDeleteRole = useCallback(async () => {
    const role = confirmAction.role!

    try {
      await deleteRoleMutation.mutateAsync(role.id)
      setConfirmAction({ type: null, role: null })
    } catch {
      setConfirmAction({ type: null, role: null })
    }
  }, [confirmAction.role, deleteRoleMutation])

  const handleCancelConfirmation = useCallback(() => {
    setConfirmAction({ type: null, role: null })
  }, [])

  // Loading state
  if (isLoading) {
    return <RolesPageSkeleton />
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-danger">Failed to load roles</div>
          <div className="text-sm text-default-500">Please try again later</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Role Management</h1>
          <p className="text-default-500 mt-1">
            Configure roles and assign permissions to control system access
          </p>
        </div>
        {canCreateRole && (
          <Button
            color="primary"
            startContent={<Plus size={20} />}
            onPress={handleCreateRole}
          >
            Create Role
          </Button>
        )}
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
                  {canUpdateRole && (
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
                  )}
                  {canDeleteRole && (
                    <Button
                      size="sm"
                      variant="flat"
                      color="danger"
                      startContent={<Trash size={16} />}
                      onPress={() => handleDeleteRoleClick(role)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {canCreateRole && isAddModalOpen && (
        <AddRoleModal
          isOpen={isAddModalOpen}
          onClose={handleCloseModal}
          onSuccess={handleModalSuccess}
        />
      )}

      {canUpdateRole && isEditModalOpen && (
        <EditRoleModal
          isOpen={isEditModalOpen}
          onClose={handleCloseModal}
          onSuccess={handleModalSuccess}
          role={selectedRole}
        />
      )}

      {canDeleteRole && (
        <RoleConfirmationModals
          confirmAction={confirmAction}
          onCancel={handleCancelConfirmation}
          onConfirmDelete={handleConfirmedDeleteRole}
          isDeleting={deleteRoleMutation.isPending}
        />
      )}
    </div>
  )
}
