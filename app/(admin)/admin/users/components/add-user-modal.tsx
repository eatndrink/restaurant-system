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
import { InputOtp } from '@heroui/input-otp'
import { Select, SelectItem } from '@heroui/select'
import { PlusIcon, FloppyDiskIcon } from '@phosphor-icons/react'

import { usePermissions } from '@/lib/client/hooks/usePermissions'
import { useCreateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'
import { useTenants } from '@/lib/client/queries/tenant.query'
import { useAuthStore } from '@/lib/client/stores'
import { addUserFormSchema, type AddUserFormData } from '@/lib/client/validations/user-form.schema'
import { useMediaUploadField } from '@/lib/client/hooks/useMediaUploadField'
import { ManagedImageUploadField } from '@/components/media/ManagedImageUploadField'
import { generateAuthCode, normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

interface AddUserModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function AddUserModal({
  isOpen,
  onClose,
  onSuccess,
}: AddUserModalProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const lastGeneratedStaffCode = useRef('')
  const createUserMutation = useCreateUser()
  const { hasPermission } = usePermissions()
  const currentTenant = useAuthStore((state) => state.currentTenant)
  const canManageOutlets = hasPermission('outlets.manage')
  const { data: roles = [], isLoading: loadingRoles } = useRoles()
  const { data: tenantsData = { tenants: [] }, isLoading: loadingTenants } = useTenants(undefined, isOpen && canManageOutlets)
  const tenantOptions = canManageOutlets
    ? tenantsData.tenants
    : currentTenant
      ? [currentTenant]
      : []
  const avatarField = useMediaUploadField({
    entityType: 'USER',
    initialUrl: null,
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

  const form = useForm<AddUserFormData>({
    resolver: zodResolver(addUserFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: '',
      email: '',
      staffCode: '',
      hotkey: '',
      pin: '',
      roleId: '',
      tenantId: canManageOutlets ? '' : currentTenant?.id || '',
    },
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = form

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      reset()
      void discardChanges(null)
      lastGeneratedStaffCode.current = ''
    }
  }, [discardChanges, isOpen, reset])

  const watchedName = form.watch('name')
  const watchedStaffCode = form.watch('staffCode')

  useEffect(() => {
    if (!watchedName) return

    const generatedStaffCode = generateAuthCode(watchedName, 'STAFF')

    if (!watchedStaffCode || watchedStaffCode === lastGeneratedStaffCode.current) {
      form.setValue('staffCode', generatedStaffCode)
      lastGeneratedStaffCode.current = generatedStaffCode
    }
  }, [form, watchedName, watchedStaffCode])

  const onSubmit = async (data: AddUserFormData) => {
    try {
      await createUserMutation.mutateAsync({
        name: data.name,
        email: data.email,
        staffCode: normalizeAuthCode(data.staffCode),
        hotkey: data.hotkey || null,
        pin: data.pin,
        roleIds: [data.roleId], // Convert single roleId to array for API compatibility
        tenantId: data.tenantId, // Add tenant ID
        avatarUploadId: pendingUploadId || undefined,
        removeAvatar: removeExisting || undefined,
      })

      markCommitted()
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error('Failed to create user:', error)
    }
  }

  const isLoading = createUserMutation.isPending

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
              <PlusIcon size={20} />
              Add New User
            </div>
            <p className="text-sm font-normal text-default-500">
              Create a staff account, assign access, and optionally stage an avatar.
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
                    isInvalid={!!errors.name}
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
                    isInvalid={!!errors.email}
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
                    isInvalid={!!errors.staffCode}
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
                    isInvalid={!!errors.hotkey}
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
                    isInvalid={!!errors.tenantId}
                    errorMessage={errors.tenantId?.message}
                    isDisabled={!canManageOutlets}
                    description={!canManageOutlets ? 'Users created here will stay in your current outlet.' : undefined}
                    variant="flat"
                    selectedKeys={field.value ? new Set([field.value]) : new Set()}
                    onSelectionChange={(keys) => {
                      const selectedValue = Array.from(keys as Set<string>)[0] || ''
                      field.onChange(selectedValue)
                    }}
                    {...(bodyRef.current && { popoverProps: { portalContainer: bodyRef.current } })}
                  >
                    {tenantOptions.map((tenant) => (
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
                    isInvalid={!!errors.roleId}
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
                  description="Stage an avatar now; it is deleted automatically if you close without saving."
                  alt="New user avatar preview"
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

              <div className="md:col-span-2 rounded-lg border border-default-200 bg-default-50 p-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="pin-input" className="text-sm font-medium text-foreground">
                    PIN
                  </label>
                  <div className="flex justify-center">
                    <Controller
                      name="pin"
                      control={control}
                      render={({ field }) => (
                        <InputOtp
                          {...field}
                          id="pin-input"
                          length={6}
                          variant="flat"
                          size="md"
                          isInvalid={!!errors.pin}
                          classNames={{
                            base: "gap-2 sm:gap-3",
                            input: "text-center text-base font-semibold",
                          }}
                        />
                      )}
                    />
                  </div>
                  {errors.pin && (
                    <p className="text-center text-tiny text-danger">{errors.pin.message}</p>
                  )}
                  <p className="text-center text-tiny text-default-500">
                    Enter a 6-digit PIN for user authentication.
                  </p>
                </div>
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
              Create User
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}
