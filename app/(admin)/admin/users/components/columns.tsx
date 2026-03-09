'use client'

import type { Column } from '@/components/ui/data-table'
import type { User as BaseUser } from '@/lib/shared/types'

import React from 'react'
import { Avatar } from '@heroui/avatar'
import { Button } from '@heroui/button'
import { CrownIcon, PencilIcon as Edit, TrashIcon } from '@phosphor-icons/react'
// Import types

// Extend the basic User type with optional display properties
export type User = BaseUser & {
  // Optional properties that might come from API joins/includes
  lastLoginAt?: string | Date | null
  pinExpiresAt?: string | Date | null
  staffCode?: string | null
  mustChangePassword?: boolean
  lockedUntil?: string | Date | null
  tenant?: {
    id: string
    name: string
  } | null
  roles?: Array<{
    id: string
    name: string
  }>
}

// Column definitions
export const userColumns: Column<User>[] = [
  {
    uid: "user",
    name: "User",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "role",
    name: "Role",
    sortable: false,
  },
  {
    uid: "outlet",
    name: "Outlet",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "lastLogin",
    name: "Last Login",
    sortable: true,
    sortType: "date",
  },
  {
    uid: "status",
    name: "Status",
    sortable: true,
    sortType: "string",
  },
  {
    uid: "actions",
    name: "Actions",
    align: "center" as const,
  },
]

// Cell renderer function
export const renderUserCell = (
  user: User,
  columnKey: string,
  onEdit?: (user: User) => void,
  onToggleStatus?: (user: User) => void,
  onDelete?: (user: User) => void,
  isUpdating?: boolean,
  isDeleting?: boolean,
  canEdit = true,
  canToggleStatus = true,
  canDelete = true
): React.ReactNode => {
  const cellValue = user[columnKey as keyof User]

  switch (columnKey) {
    case "user":
      return (
        <div className="flex items-center gap-3">
          <Avatar
            src={user.avatar || undefined}
            name={user.name}
            size="sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{user.name}</span>
              {user.roles?.some((role) => role.name === 'Super Admin') && (
                <CrownIcon size={16} className="text-warning" />
              )}
          </div>
            <span className="text-sm text-default-500">{user.email}</span>
            {user.staffCode && (
              <span className="text-xs text-default-400">Code: {user.staffCode}</span>
            )}
          </div>
        </div>
      )

    case "role":
      return (
        <div className="flex flex-wrap gap-1">
          {user.roles && user.roles.length > 0 ? (
            user.roles.map((role) => (
              <span
                key={role.id}
                className={`px-2 py-1 text-xs rounded ${role.name === 'Super Admin'
                    ? 'bg-warning/10 text-warning'
                    : 'bg-primary/10 text-primary'
                  }`}
              >
                {role.name}
              </span>
            ))
          ) : (
            <span className="text-sm text-default-400 italic">No role assigned</span>
          )}
        </div>
      )

    case "outlet":
      return user.tenant ? (
        <span className="text-sm">{user.tenant.name}</span>
      ) : (
        <span className="text-sm text-default-400 italic">Global Access</span>
      )

    case "lastLogin":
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

      return (
        <div className="text-sm">
          <div>{formatLastLogin(user.lastLoginAt ?? null)}</div>
          {user.pinExpiresAt && (
            <div className={`text-xs ${isPinExpired(user.pinExpiresAt)
                ? 'text-danger'
                : 'text-default-400'
              }`}>
              PIN {isPinExpired(user.pinExpiresAt) ? 'expired' : 'expires'} {
                new Date(user.pinExpiresAt).toLocaleDateString()
              }
            </div>
          )}
          {user.mustChangePassword && (
            <div className="text-xs text-warning">Password reset required</div>
          )}
        </div>
      )

    case "status":
      return (
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${user.isActive ? 'bg-success' : 'bg-default-300'
            }`} />
          <span className="text-sm">
            {user.lockedUntil && new Date(user.lockedUntil) > new Date()
              ? 'Locked'
              : user.isActive
                ? 'Active'
                : 'Inactive'}
          </span>
        </div>
      )

    case "actions":
      return (
        <div className="flex gap-2">
          {canEdit && (
            <Button
              size="sm"
              variant="flat"
              color="primary"
              startContent={<Edit size={16} />}
              onPress={() => onEdit?.(user)}
            >
              Edit
            </Button>
          )}
          {canToggleStatus && (
            <Button
              size="sm"
              variant="flat"
              color={user.isActive ? "warning" : "success"}
              onPress={() => onToggleStatus?.(user)}
              isLoading={isUpdating}
              spinner={<div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
            >
              {user.isActive ? 'Disable' : 'Enable'}
            </Button>
          )}
          {canDelete && (
            <Button
              size="sm"
              variant="flat"
              color="danger"
              startContent={isDeleting ? undefined : <TrashIcon size={16} />}
              onPress={() => onDelete?.(user)}
              isLoading={isDeleting}
              spinner={<div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
            >
              Delete
            </Button>
          )}
        </div>
      )

    default:
      if (cellValue instanceof Date) {
        return cellValue.toLocaleDateString()
      }
      if (typeof cellValue === 'object' && cellValue !== null) {
        return JSON.stringify(cellValue)
      }
      return cellValue as React.ReactNode
  }
}
