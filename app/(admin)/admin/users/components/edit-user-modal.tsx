'use client'

import React, { useEffect } from 'react'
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
import { Select, SelectItem } from '@heroui/select'
import { Checkbox } from '@heroui/checkbox'
import { Avatar } from '@heroui/avatar'
import { FloppyDiskIcon } from '@phosphor-icons/react'

import type { User } from './columns'
import { useUpdateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'

// Simple validation schema for edit user
const editUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  pin: z.string().optional(),
  roleIds: z.array(z.string()).min(1, 'Please select at least one role'),
  isActive: z.boolean(),
})

type EditUserFormData = z.infer<typeof editUserSchema>

interface EditUserModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  user: User | null
}

export default function EditUserModal({
  isOpen,
  onClose,
  onSuccess,
  user,
}: EditUserModalProps) {
  const updateUserMutation = useUpdateUser()
  const { data: roles = [], isLoading: loadingRoles } = useRoles()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditUserFormData>({
    resolver: zodResolver(editUserSchema),
    mode: "onSubmit",
    defaultValues: {
      name: '',
      email: '',
      pin: '',
      roleIds: [],
      isActive: true,
    },
  })

  // Debug logging
  useEffect(() => {
    console.log('[EDIT USER FORM ERRORS]', errors)
  }, [errors])

  // Reset form when modal opens or user changes
  useEffect(() => {
    if (isOpen && user) {
      reset({
        name: user.name,
        email: user.email,
        pin: '', // Always empty for security
        roleIds: user.roles?.map(role => role.id) || [],
        isActive: user.isActive,
      })
    }
  }, [isOpen, user, reset])

  const onSubmit = async (data: EditUserFormData) => {
    console.log('[EDIT USER SUBMIT]', data)
    
    if (!user) return

    try {
      const updateData: any = {
        name: data.name,
        email: data.email,
        roleIds: data.roleIds,
        isActive: data.isActive,
      }
      
      // Only include pin if provided
      if (data.pin && data.pin.trim() !== '') {
        updateData.pin = data.pin
      }
      
      await updateUserMutation.mutateAsync({ 
        id: user.id, 
        data: updateData 
      })
      
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error('Failed to update user:', error)
    }
  }

  const isLoading = updateUserMutation.isPending

  const handleClose = () => {
    if (!isLoading) {
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      isDismissable={!isLoading}
      hideCloseButton={isLoading}
    >
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Avatar
                src={user?.avatar || undefined}
                name={user?.name}
                size="sm"
              />
              Edit User
            </div>
            <p className="text-sm text-default-500 font-normal">
              Update user information and permissions
            </p>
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
                  isInvalid={Boolean(errors.name)}
                  errorMessage={errors.name?.message}
                  variant="flat"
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
                  isInvalid={Boolean(errors.email)}
                  errorMessage={errors.email?.message}
                  variant="flat"
                />
              )}
            />

            {/* PIN Field */}
            <Controller
              name="pin"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="password"
                  label="New PIN"
                  placeholder="Leave empty to keep current PIN"
                  isInvalid={Boolean(errors.pin)}
                  errorMessage={errors.pin?.message}
                  description="Leave empty to keep the current PIN"
                  variant="flat"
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
                  isInvalid={Boolean(errors.roleIds)}
                  errorMessage={errors.roleIds?.message}
                  variant="flat"
                  selectedKeys={new Set(field.value || [])}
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
              startContent={<FloppyDiskIcon size={16} />}
              isLoading={isLoading}
            >
              Update User
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}
