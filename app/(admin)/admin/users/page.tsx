'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@heroui/button'
import { PlusIcon } from '@phosphor-icons/react'

// Components
import { DataTable } from '@/components/ui/data-table'
import { userColumns, renderUserCell, type User } from './components/columns'
import AddUserModal from './components/add-user-modal'
import EditUserModal from './components/edit-user-modal'
import UserTableSkeleton from './components/user-table-skeleton'
import ConfirmationModals from './components/user-confirmation-modals'

// Hooks and queries
import { useUsers, useUpdateUser, useDeleteUser } from '@/lib/client/queries/user.query'
import { toast } from '@/lib/client/toast'

export default function UserManagementPage() {
  // State for modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  
  // Loading states for individual users
  const [loadingUsers, setLoadingUsers] = useState<{
    updating: Set<string>
    deleting: Set<string>
  }>({
    updating: new Set(),
    deleting: new Set()
  })

  // Confirmation states
  const [confirmAction, setConfirmAction] = useState<{
    type: 'toggle' | 'delete' | null
    user: User | null
  }>({ type: null, user: null })

  // Use real data
  const { data: users = [], isLoading, error } = useUsers()
  const updateUserMutation = useUpdateUser()
  const deleteUserMutation = useDeleteUser()

  // Modal handlers
  const handleCreateUser = useCallback(() => {
    setIsAddModalOpen(true)
  }, [])

  const handleEditUser = useCallback((user: User) => {
    setSelectedUser(user)
    setIsEditModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setSelectedUser(null)
  }, [])

  const handleModalSuccess = useCallback(() => {
    setIsAddModalOpen(false)
    setIsEditModalOpen(false)
    setSelectedUser(null)
    toast.success(
      'Success',
      'User operation completed successfully'
    )
  }, [])

  // Action handlers with confirmation
  const handleToggleStatusClick = useCallback((user: User) => {
    setConfirmAction({ type: 'toggle', user })
  }, [])

  const handleDeleteUserClick = useCallback((user: User) => {
    setConfirmAction({ type: 'delete', user })
  }, [])

  const handleConfirmedToggleStatus = useCallback(async () => {
    const user = confirmAction.user!
    
    // Add to updating set
    setLoadingUsers(prev => {
      const newUpdating = new Set(prev.updating)
      newUpdating.add(user.id)
      return { ...prev, updating: newUpdating }
    })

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
    } finally {
      // Remove from updating set
      setLoadingUsers(prev => {
        const newUpdating = new Set(prev.updating)
        newUpdating.delete(user.id)
        return { ...prev, updating: newUpdating }
      })
      setConfirmAction({ type: null, user: null })
    }
  }, [confirmAction.user, updateUserMutation])

  const handleConfirmedDeleteUser = useCallback(async () => {
    const user = confirmAction.user!
    
    // Add to deleting set
    setLoadingUsers(prev => {
      const newDeleting = new Set(prev.deleting)
      newDeleting.add(user.id)
      return { ...prev, deleting: newDeleting }
    })

    try {
      await deleteUserMutation.mutateAsync(user.id)
      toast.success('User Deleted', `${user.name} has been deleted`)
    } catch (error: any) {
      toast.error('Error', error.message || 'Failed to delete user')
    } finally {
      // Remove from deleting set
      setLoadingUsers(prev => {
        const newDeleting = new Set(prev.deleting)
        newDeleting.delete(user.id)
        return { ...prev, deleting: newDeleting }
      })
      setConfirmAction({ type: null, user: null })
    }
  }, [confirmAction.user, deleteUserMutation])

  const handleCancelConfirmation = useCallback(() => {
    setConfirmAction({ type: null, user: null })
  }, [])

  // Cell renderer with actions
  const cellRenderer = useCallback((user: User, columnKey: string) => {
    return renderUserCell(
      user,
      columnKey,
      handleEditUser,
      handleToggleStatusClick,
      handleDeleteUserClick,
      loadingUsers.updating.has(user.id),
      loadingUsers.deleting.has(user.id)
    )
  }, [handleEditUser, handleToggleStatusClick, handleDeleteUserClick, loadingUsers.updating, loadingUsers.deleting])

  // Loading state
  if (isLoading) {
    return <UserTableSkeleton />
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-medium text-danger">Failed to load users</div>
          <div className="text-sm text-default-500">Please try again later</div>
        </div>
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
          startContent={<PlusIcon size={20} />}
          onPress={handleCreateUser}
        >
          Add User
        </Button>
      </div>

      {/* Data Table */}
      <DataTable<User>
        mode="client"
        columns={userColumns}
        data={users}
        renderCell={cellRenderer}
        searchKeys={['name', 'email']}
        searchPlaceholder="Search users by name or email..."
        emptyContent="No users found"
        enablePagination
        enableSearch
        enableSorting
      />

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
      />

      {/* Edit User Modal */}
      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        user={selectedUser}
      />

      {/* Confirmation Modals */}
      <ConfirmationModals
        confirmAction={confirmAction}
        loadingUsers={loadingUsers}
        onCancel={handleCancelConfirmation}
        onConfirmToggle={handleConfirmedToggleStatus}
        onConfirmDelete={handleConfirmedDeleteUser}
      />
    </div>
  )
}