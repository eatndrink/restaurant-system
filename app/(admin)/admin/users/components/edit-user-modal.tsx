'use client'

import type { User } from './columns'

import React, { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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

import { editUserFormSchema, type EditUserFormData } from '@/lib/client/validations'
import { useUpdateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'
import { useTenants } from '@/lib/client/queries/tenant.query'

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
  const bodyRef = useRef<HTMLDivElement>(null)
  const updateUserMutation = useUpdateUser()
  const { data: roles = [], isLoading: loadingRoles } = useRoles()
  const { data: tenantsResponse, isLoading: loadingTenants } = useTenants()
  const tenants = tenantsResponse?.tenants || []

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditUserFormData>({
    resolver: zodResolver(editUserFormSchema),
    mode: "onSubmit",
    defaultValues: {
      name: '',
      email: '',
      pin: '',
      roleId: '',
      tenantId: '',
      isActive: true,
    },
  })

  // Reset form when modal opens or user changes
  useEffect(() => {
    if (isOpen && user) {
      const resetData = {
        name: user.name,
        email: user.email,
        pin: '',
        roleId: user.roles?.[0]?.id || '',
        tenantId: user.tenantId || '',
        isActive: user.isActive,
      }
      reset(resetData)
    }
  }, [isOpen, user, reset])

  const onSubmit = async (data: EditUserFormData) => {
    if (!user) return

    try {
      const updateData: any = {
        name: data.name,
        email: data.email,
        roleIds: [data.roleId],
        tenantId: data.tenantId,
        isActive: data.isActive,
      }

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
            <div ref={bodyRef}>
            {/* Name Field */}
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Full Name"
                  placeholder="Enter user's full name"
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
                  description="Enter a 6-digit PIN or leave empty to keep current PIN"
                  variant="flat"
                  maxLength={6}
                />
              )}
            />

            {/* Outlet/Tenant Field */}
            <Controller
              name="tenantId"
              control={control}
              render={({ field }) => (
                <Select
                  label="Outlet"
                  placeholder="Select outlet/tenant"
                  isLoading={loadingTenants}
                  isInvalid={Boolean(errors.tenantId)}
                  errorMessage={errors.tenantId?.message}
                  variant="flat"
                  selectedKeys={field.value ? new Set([field.value]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selectedValue = Array.from(keys as Set<string>)[0] || ''
                    field.onChange(selectedValue)
                  }}
                  {...(bodyRef.current && { popoverProps: { portalContainer: bodyRef.current } })}
                >
                  {tenants.map((tenant) => (
                    <SelectItem key={tenant.id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
                </Select>
              )}
            />

            {/* Role Field */}
            <Controller
              name="roleId"
              control={control}
              render={({ field }) => (
                <Select
                  label="Role"
                  placeholder="Select user role"
                  isLoading={loadingRoles}
                  isInvalid={Boolean(errors.roleId)}
                  errorMessage={errors.roleId?.message}
                  variant="flat"
                  selectedKeys={field.value ? new Set([field.value]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selectedValue = Array.from(keys as Set<string>)[0] || ''
                    field.onChange(selectedValue)
                  }}
                  {...(bodyRef.current && { popoverProps: { portalContainer: bodyRef.current } })}
                >
                  {roles
                    .filter(role => role.name !== 'Super Admin')
                    .map((role) => (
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
            </div>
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
