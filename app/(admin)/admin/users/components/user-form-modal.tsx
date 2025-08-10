'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@heroui/modal'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Checkbox } from '@heroui/checkbox'
import { Select, SelectItem } from '@heroui/select'
import { Avatar } from '@heroui/avatar'
import { Plus, FloppyDisk } from '@phosphor-icons/react'

// Import types and hooks
import type { User } from './columns'
import { useCreateUser, useUpdateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'

// Validation schema
const userFormSchema = z.object({
  name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email'),
  password: z.string().optional(),
  isActive: z.boolean(),
  roleIds: z.array(z.string()).min(1, 'At least one role is required'),
})

type UserFormData = z.infer<typeof userFormSchema>

interface UserFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  user?: User | null
  mode: 'create' | 'edit'
}

export default function UserFormModal({
  isOpen,
  onClose,
  onSuccess,
  user,
  mode,
}: UserFormModalProps) {
  // React Query hooks
  const createUserMutation = useCreateUser()
  const updateUserMutation = useUpdateUser()
  const { data: roles = [], isLoading: loadingRoles } = useRoles()

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      isActive: true,
      roleIds: [],
    },
  })

  // Reset form when modal opens/closes or user changes
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && user) {
        reset({
          name: user.name,
          email: user.email,
          password: '', // Always empty for security
          isActive: user.isActive,
          roleIds: user.roles?.map(role => role.id) || [],
        })
      } else {
        reset({
          name: '',
          email: '',
          password: '',
          isActive: true,
          roleIds: [],
        })
      }
    }
  }, [isOpen, mode, user, reset])

  // Handle form submission
  const onSubmit = async (data: UserFormData) => {
    try {
      if (mode === 'create') {
        // Password is required for creation
        if (!data.password || data.password.trim() === '') {
          throw new Error('Password is required for new users')
        }
        
        await createUserMutation.mutateAsync({
          name: data.name.trim(),
          email: data.email.trim(),
          pin: data.password,
          roleIds: data.roleIds,
        })
      } else if (mode === 'edit' && user) {
        const updateData: any = {
          name: data.name.trim(),
          email: data.email.trim(),
          isActive: data.isActive,
          roleIds: data.roleIds,
        }
        
        // Only include pin if password is provided
        if (data.password && data.password.trim() !== '') {
          updateData.pin = data.password
        }
        
        await updateUserMutation.mutateAsync({ id: user.id, data: updateData })
      }
      
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error('Failed to save user:', error)
      // Error handling is automatically done by React Query
      // You can add toast notifications here if needed
    }
  }

  // Determine loading state from mutations
  const isLoading = createUserMutation.isPending || updateUserMutation.isPending

  // Handle modal close
  const handleClose = () => {
    if (!isLoading) {
      onClose()
    }
  }

  const watchedRoleIds = watch('roleIds')

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="2xl"
      scrollBehavior="inside"
      isDismissable={!isLoading}
      hideCloseButton={isLoading}
    >
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              {mode === 'create' ? (
                <>
                  <Plus size={20} />
                  Create New User
                </>
              ) : (
                <>
                  <Avatar
                    src={user?.avatar || undefined}
                    name={user?.name}
                    size="sm"
                  />
                  Edit User
                </>
              )}
            </div>
            {mode === 'edit' && (
              <p className="text-sm text-default-500 font-normal">
                Update user information and permissions
              </p>
            )}
          </ModalHeader>

          <ModalBody className="gap-4">
            {/* Name Field */}
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Full Name"
                  placeholder="Enter user's full name"
                  isRequired
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                  variant="bordered"
                />
              )}
            />

            {/* Email Field */}
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="email"
                  label="Email Address"
                  placeholder="Enter user's email"
                  isRequired
                  isInvalid={!!errors.email}
                  errorMessage={errors.email?.message}
                  variant="bordered"
                />
              )}
            />

            {/* Password Field */}
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="password"
                  label={mode === 'create' ? 'Password' : 'New Password'}
                  placeholder={
                    mode === 'create' 
                      ? 'Enter password' 
                      : 'Leave empty to keep current password'
                  }
                  isRequired={mode === 'create'}
                  description={
                    mode === 'edit' 
                      ? 'Leave empty to keep the current password' 
                      : undefined
                  }
                  variant="bordered"
                />
              )}
            />

            {/* Roles Field */}
            <Controller
              name="roleIds"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Roles"
                  placeholder="Select user roles"
                  selectionMode="multiple"
                  isRequired
                  isLoading={loadingRoles}
                  isInvalid={!!errors.roleIds}
                  errorMessage={errors.roleIds?.message}
                  variant="bordered"
                  selectedKeys={new Set(field.value)}
                  onSelectionChange={(keys) => {
                    const selectedArray = Array.from(keys) as string[]
                    field.onChange(selectedArray)
                  }}
                >
                  {roles.map((role) => (
                    <SelectItem key={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </Select>
              )}
            />

            {/* Active Status */}
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Checkbox
                  isSelected={field.value}
                  onValueChange={field.onChange}
                >
                  <div className="flex flex-col">
                    <span>Active User</span>
                    <span className="text-sm text-default-500">
                      User can login and access the system
                    </span>
                  </div>
                </Checkbox>
              )}
            />

            {/* Selected Roles Preview */}
            {watchedRoleIds.length > 0 && (
              <div className="p-3 rounded-lg bg-default-50">
                <p className="text-sm font-medium mb-2">Selected Roles:</p>
                <div className="flex flex-wrap gap-2">
                  {watchedRoleIds.map((roleId) => {
                    const role = roles.find(r => r.id === roleId)
                    return role ? (
                      <span
                        key={roleId}
                        className="px-2 py-1 text-xs rounded bg-primary/10 text-primary"
                      >
                        {role.name}
                      </span>
                    ) : null
                  })}
                </div>
              </div>
            )}
          </ModalBody>

          <ModalFooter>
            <Button
              color="danger"
              variant="light"
              onPress={handleClose}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              color="primary"
              type="submit"
              startContent={<FloppyDisk size={16} />}
              isLoading={isLoading}
            >
              {isLoading 
                ? (mode === 'create' ? 'Creating...' : 'Updating...') 
                : (mode === 'create' ? 'Create User' : 'Update User')
              }
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}
