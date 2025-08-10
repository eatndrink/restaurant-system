'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Pagination } from '@heroui/pagination'
import { Card, CardBody, CardHeader } from '@heroui/card'
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from '@heroui/table'
import { Plus, MagnifyingGlass } from '@phosphor-icons/react'

// Components
import { userColumns, renderUserCell, type User } from './components/columns'
import UserFormModal from './components/user-form-modal'
import UserTableSkeleton from './components/user-table-skeleton'

// Hooks and queries
import { useUsers, useUpdateUser, useDeleteUser } from '@/lib/client/queries/user.query'
import { toast } from '@/lib/client/toast'

export default function UserManagementPage() {
  // State for modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')

  // Table state
  const [filterValue, setFilterValue] = useState("")
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set([]))
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [page, setPage] = useState(1)
  const [sortDescriptor, setSortDescriptor] = useState<{
    column?: React.Key
    direction: 'ascending' | 'descending'
  }>({ direction: 'ascending' })

  // Use real data
  const { data: users = [], isLoading, error } = useUsers()
  const updateUserMutation = useUpdateUser()
  const deleteUserMutation = useDeleteUser()

  // Filter and sort data
  const filteredItems = useMemo(() => {
    let filteredUsers = [...users]

    if (filterValue) {
      filteredUsers = filteredUsers.filter((user) =>
        user.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        user.email.toLowerCase().includes(filterValue.toLowerCase())
      )
    }

    return filteredUsers
  }, [users, filterValue])

  const sortedItems = useMemo(() => {
    if (!sortDescriptor.column) {
      return filteredItems
    }

    return [...filteredItems].sort((a, b) => {
      const columnKey = String(sortDescriptor.column!)
      const first = (a as any)[columnKey]
      const second = (b as any)[columnKey]
      
      // Handle null/undefined values
      if (first == null && second == null) return 0
      if (first == null) return 1
      if (second == null) return -1
      
      const cmp = first < second ? -1 : first > second ? 1 : 0
      return sortDescriptor.direction === 'descending' ? -cmp : cmp
    })
  }, [filteredItems, sortDescriptor])

  // Pagination
  const pages = Math.ceil(sortedItems.length / rowsPerPage) || 1
  const items = useMemo(() => {
    const start = (page - 1) * rowsPerPage
    const end = start + rowsPerPage
    return sortedItems.slice(start, end)
  }, [page, sortedItems, rowsPerPage])

  // Event handlers
  const onSearchChange = useCallback((value?: string) => {
    if (value) {
      setFilterValue(value)
      setPage(1)
    } else {
      setFilterValue("")
    }
  }, [])

  const onClear = useCallback(() => {
    setFilterValue("")
    setPage(1)
  }, [])

  const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(Number(e.target.value))
    setPage(1)
  }, [])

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

  // Modal handlers
  const handleCreateUser = () => {
    setSelectedUser(null)
    setModalMode('create')
    setIsModalOpen(true)
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setModalMode('edit')
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedUser(null)
  }

  const handleModalSuccess = () => {
    toast.success(
      modalMode === 'create' ? 'User Created' : 'User Updated',
      `User has been ${modalMode === 'create' ? 'created' : 'updated'} successfully`
    )
  }

  // Action handlers
  const handleToggleStatus = async (user: User) => {
    const isSuperAdmin = user.roles?.some((role) => role.name === 'Super Admin') || false
    
    if (isSuperAdmin) {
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

  const handleDeleteUser = async (user: User) => {
    const isSuperAdmin = user.roles?.some((role) => role.name === 'Super Admin') || false
    
    if (isSuperAdmin) {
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

  // Cell renderer with actions
  const cellRenderer = useCallback((user: User, columnKey: string) => {
    return renderUserCell(
      user,
      columnKey,
      handleEditUser,
      handleToggleStatus,
      handleDeleteUser,
      updateUserMutation.isPending,
      deleteUserMutation.isPending
    )
  }, [updateUserMutation.isPending, deleteUserMutation.isPending])

  // Top content
  const topContent = useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[44%]"
            placeholder="Search users by name or email..."
            startContent={<MagnifyingGlass className="text-default-400" size={18} />}
            value={filterValue}
            onClear={onClear}
            onValueChange={onSearchChange}
          />
          <div className="flex gap-3">
            <span className="text-default-400 text-sm">
              {filteredItems.length} total users
            </span>
          </div>
        </div>
      </div>
    )
  }, [filterValue, filteredItems.length, onSearchChange, onClear])

  // Bottom content
  const bottomContent = useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-default-400 text-sm">
            {selectedKeys.size > 0 ? `${selectedKeys.size} of ${items.length} selected` : ''}
          </span>
          <label className="flex items-center text-default-400 text-sm gap-2">
            Rows per page:
            <select
              className="bg-transparent outline-none text-default-400 text-sm"
              value={rowsPerPage}
              onChange={onRowsPerPageChange}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="20">20</option>
            </select>
          </label>
        </div>
        
        {pages > 1 && (
          <Pagination
            isCompact
            showControls
            showShadow
            color="primary"
            page={page}
            total={pages}
            onChange={setPage}
          />
        )}
      </div>
    )
  }, [selectedKeys.size, items.length, rowsPerPage, page, pages, onRowsPerPageChange])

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

      {/* Data Table */}
      <Card>
        <CardHeader>
          {topContent}
        </CardHeader>
        
        <CardBody className="p-0">
          <Table
            aria-label="Users table"
            bottomContent={bottomContent}
            bottomContentPlacement="outside"
            selectedKeys={selectedKeys}
            selectionMode="multiple"
            sortDescriptor={sortDescriptor.column ? { column: sortDescriptor.column, direction: sortDescriptor.direction } as any : undefined}
            topContentPlacement="outside"
            onSelectionChange={(keys) => setSelectedKeys(keys as Set<string>)}
            onSortChange={setSortDescriptor}
            classNames={{
              wrapper: "min-h-[300px]",
            }}
          >
            <TableHeader columns={userColumns}>
              {(column) => (
                <TableColumn
                  key={column.uid}
                  align={column.align || "start"}
                  allowsSorting={column.sortable}
                >
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody
              emptyContent="No users found"
              items={items}
            >
              {(item) => (
                <TableRow key={item.id}>
                  {(columnKey) => (
                                      <TableCell>
                    {cellRenderer(item as User, columnKey as string)}
                  </TableCell>
                  )}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* User Form Modal - Temporarily disabled for testing */}
      {/* <UserFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        user={selectedUser}
        mode={modalMode}
      /> */}
    </div>
  )
}