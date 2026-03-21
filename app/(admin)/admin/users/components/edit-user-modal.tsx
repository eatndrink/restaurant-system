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

import { usePermissions } from '@/lib/client/hooks/usePermissions'
import { editUserFormSchema, type EditUserFormData } from '@/lib/client/validations'
import { useUpdateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'
import { useTenants } from '@/lib/client/queries/tenant.query'
import { useAuthStore } from '@/lib/client/stores'
import { useMediaUploadField } from '@/lib/client/hooks/useMediaUploadField'
import { ManagedImageUploadField } from '@/components/media/ManagedImageUploadField'
import { normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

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
  const { hasPermission } = usePermissions()
  const currentTenant = useAuthStore((state) => state.currentTenant)
  const canManageOutlets = hasPermission('outlets.manage')
  const { data: roles = [], isLoading: loadingRoles } = useRoles()
  const { data: tenantsResponse, isLoading: loadingTenants } = useTenants(undefined, isOpen && canManageOutlets)
  const selectedTenantOption = user?.tenant
    ? { id: user.tenant.id, name: user.tenant.name, slug: '' }
    : currentTenant
  const tenants = canManageOutlets
    ? tenantsResponse?.tenants || []
    : selectedTenantOption
      ? [selectedTenantOption]
      : []
  const avatarField = useMediaUploadField({
    entityType: 'USER',
    initialUrl: user?.avatar ?? null,
  })
  const {
    displayUrl,
    pendingUploadId,
    removeExisting,
    preparedUpload,
    isPreparing,
    isCompleting,
    prepareUpload,
    handleUploadSuccess,
    handleWidgetClose,
    removeImage,
    markCommitted,
    discardChanges,
  } = avatarField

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
      staffCode: '',
      hotkey: '',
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
        staffCode: user.staffCode || '',
        hotkey: user.hotkey || '',
        pin: '',
        roleId: user.roles?.[0]?.id || '',
        tenantId: user.tenantId || '',
        isActive: user.isActive,
      }
      reset(resetData)
    } else if (!isOpen) {
      void discardChanges(user?.avatar ?? null)
    }
  }, [discardChanges, isOpen, reset, user])

  const onSubmit = async (data: EditUserFormData) => {
    if (!user) return

    try {
      const updateData: any = {
        name: data.name,
        email: data.email,
        staffCode: normalizeAuthCode(data.staffCode),
        hotkey: data.hotkey || null,
        roleIds: [data.roleId],
        tenantId: data.tenantId,
        isActive: data.isActive,
      }

      if (data.pin && data.pin.trim() !== '') {
        updateData.pin = data.pin
      }

      updateData.avatarUploadId = pendingUploadId || undefined
      updateData.removeAvatar = removeExisting || undefined

      await updateUserMutation.mutateAsync({
        id: user.id,
        data: updateData
      })

      markCommitted()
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
      size="2xl"
      scrollBehavior="inside"
      isDismissable={!isLoading}
      isKeyboardDismissDisabled={isLoading}
      hideCloseButton={isLoading}
      classNames={{
        base: "mx-2 max-h-[90svh] sm:mx-4",
        body: "gap-5 overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6",
        header: "px-5 pt-5 pb-2 sm:px-6 sm:pt-6",
        footer: "px-5 py-4 sm:px-6",
      }}
    >
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Avatar
                src={displayUrl || user?.avatar || undefined}
                name={user?.name}
                size="sm"
              />
              Edit User
            </div>
            <p className="text-sm text-default-500 font-normal">
              Update user information and permissions
            </p>
          </ModalHeader>

          <ModalBody>
            <div ref={bodyRef} className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

              <Controller
                name="staffCode"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Staff Code"
                    placeholder="CASH01"
                    onChange={(event) => field.onChange(normalizeAuthCode(event.target.value))}
                    isInvalid={Boolean(errors.staffCode)}
                    errorMessage={errors.staffCode?.message}
                    variant="flat"
                    description="Used by staff on the public outlet login screen."
                  />
                )}
              />

              <Controller
                name="hotkey"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    label="Hotkey"
                    placeholder="e.g. A"
                    maxLength={1}
                    isInvalid={Boolean(errors.hotkey)}
                    errorMessage={errors.hotkey?.message}
                    variant="flat"
                    description="Single key shortcut for quick staff selection during order creation."
                  />
                )}
              />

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
                    isDisabled={!canManageOutlets}
                    description={!canManageOutlets ? 'You can only keep this user in your current outlet.' : undefined}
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

              <div className="md:col-span-2">
                <ManagedImageUploadField
                  label="Avatar"
                  description="Stage a replacement avatar here. Unsaved changes are cleaned up automatically."
                  alt={user?.name ? `${user.name} avatar preview` : 'User avatar preview'}
                  layout="compact"
                  disabled={isLoading}
                  displayUrl={displayUrl}
                  preparedUpload={preparedUpload}
                  isPreparing={isPreparing}
                  isCompleting={isCompleting}
                  onPrepareUpload={prepareUpload}
                  onUploadSuccess={handleUploadSuccess}
                  onWidgetClose={handleWidgetClose}
                  onRemoveImage={removeImage}
                  removeExisting={removeExisting}
                />
              </div>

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
                    description="Enter a 6-digit PIN only when you want to rotate the current one."
                    variant="flat"
                    maxLength={6}
                  />
                )}
              />

              <div className="flex items-center rounded-lg border border-default-200 bg-default-50 px-4 py-3">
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
                          User can login and access the system.
                        </span>
                      </div>
                    </Checkbox>
                  )}
                />
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="flex-col-reverse sm:flex-row">
            <Button
              color="danger"
              variant="light"
              onPress={handleClose}
              isDisabled={isLoading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              color="primary"
              type="submit"
              startContent={<FloppyDiskIcon size={16} />}
              isLoading={isLoading}
              className="w-full sm:w-auto"
            >
              Update User
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}
