import React, { useEffect } from 'react'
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
import { PlusIcon, FloppyDiskIcon } from '@phosphor-icons/react'

import { useCreateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'
import { addUserFormSchema, type AddUserFormData } from '@/lib/client/validations/user-form.schema'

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
  const createUserMutation = useCreateUser()
  const { data: roles = [], isLoading: loadingRoles } = useRoles()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddUserFormData>({
    resolver: zodResolver(addUserFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: '',
      email: '',
      pin: '',
      roleId: '',
    },
  })

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      reset()
    }
  }, [isOpen, reset])

  const onSubmit = async (data: AddUserFormData) => {
    try {
      await createUserMutation.mutateAsync({
        name: data.name,
        email: data.email,
        pin: data.pin,
        roleIds: [data.roleId], // Convert single roleId to array for API compatibility
      })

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
      size="lg"
      isDismissable={!isLoading}
      hideCloseButton={isLoading}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <PlusIcon size={20} />
            Add New User
          </div>
        </ModalHeader>

        <ModalBody className="gap-4">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Name Field */}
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
                  isInvalid={!!errors.email}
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
                  label="PIN"
                  placeholder="Enter 4-8 digit PIN"
                  isInvalid={!!errors.pin}
                  errorMessage={errors.pin?.message}
                  description="PIN must be 4-8 digits"
                  variant="flat"
                />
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
                  isInvalid={!!errors.roleId}
                  errorMessage={errors.roleId?.message}
                  variant="flat"
                  selectedKeys={field.value ? new Set([field.value]) : new Set()}
                  onSelectionChange={(keys) => {
                    const selectedValue = Array.from(keys as Set<string>)[0] || ''
                    field.onChange(selectedValue)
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

            {/* Submit button inside form */}
            <Button
              color="primary"
              type="submit"
              startContent={<FloppyDiskIcon size={16} />}
              isLoading={isLoading}
              className="w-full mt-2"
            >
              Create User
            </Button>
          </form>
        </ModalBody>

        <ModalFooter>
          <Button
            color="danger"
            variant="light"
            onPress={handleClose}
            isDisabled={isLoading}
            className="w-full"
          >
            Cancel
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
