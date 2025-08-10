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
import { PlusIcon, FloppyDiskIcon } from '@phosphor-icons/react'

import { useCreateUser } from '@/lib/client/queries/user.query'
import { useRoles } from '@/lib/client/queries/role.query'

// Enhanced validation schema
const addUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  pin: z.string().min(4, 'PIN must be at least 4 digits').max(8, 'PIN must be at most 8 digits'),
  roleIds: z.array(z.string()).min(1, 'Please select at least one role'),
})

type AddUserFormData = z.infer<typeof addUserSchema>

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
    trigger,
    formState: { errors, isSubmitted, touchedFields },
  } = useForm<AddUserFormData>({
    resolver: zodResolver(addUserSchema),
    mode: "onSubmit", // Keep original mode
    reValidateMode: "onChange",
    defaultValues: {
      name: '',
      email: '',
      pin: '',
      roleIds: [],
    },
  })

  // Debug logging
  useEffect(() => {
    console.log('[FORM ERRORS]', errors)
    console.log('[IS SUBMITTED]', isSubmitted)
    console.log('[TOUCHED FIELDS]', touchedFields)
  }, [errors, isSubmitted, touchedFields])

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      reset()
    }
  }, [isOpen, reset])

  const onSubmit = async (data: AddUserFormData) => {
    console.log('[ADD USER SUBMIT]', data)
    
    try {
      await createUserMutation.mutateAsync({
        name: data.name,
        email: data.email,
        pin: data.pin,
        roleIds: data.roleIds,
      })
      
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error('Failed to create user:', error)
    }
  }

  // Handle form submission with validation trigger
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Trigger validation on all fields
    const isValid = await trigger()
    console.log('[VALIDATION RESULT]', isValid)
    
    if (isValid) {
      handleSubmit(onSubmit)()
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
            <form onSubmit={handleFormSubmit}>
              {/* Name Field */}
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    label="Full Name"
                    placeholder="Enter user's full name"
                    isRequired
                    isInvalid={!!(fieldState.error || (isSubmitted && errors.name))}
                    errorMessage={fieldState.error?.message || errors.name?.message}
                    variant="flat"
                  />
                )}
              />

              {/* Email Field */}
              <Controller
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    type="email"
                    label="Email Address"
                    placeholder="Enter user's email"
                    isRequired
                    isInvalid={!!(fieldState.error || (isSubmitted && errors.email))}
                    errorMessage={fieldState.error?.message || errors.email?.message}
                    variant="flat"
                  />
                )}
              />

              {/* PIN Field */}
              <Controller
                name="pin"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    type="password"
                    label="PIN"
                    placeholder="Enter 4-8 digit PIN"
                    isRequired
                    isInvalid={!!(fieldState.error || (isSubmitted && errors.pin))}
                    errorMessage={fieldState.error?.message || errors.pin?.message}
                    description="PIN must be 4-8 digits"
                    variant="flat"
                  />
                )}
              />

              {/* Roles Field */}
              <Controller
                name="roleIds"
                control={control}
                render={({ field, fieldState }) => (
                  <Select
                    {...field}
                    label="Roles"
                    placeholder="Select user roles"
                    selectionMode="multiple"
                    isRequired
                    isLoading={loadingRoles}
                    isInvalid={!!(fieldState.error || (isSubmitted && errors.roleIds))}
                    errorMessage={fieldState.error?.message || errors.roleIds?.message}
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

              {/* Submit button inside form */}
              <Button
                color="primary"
                type="submit"
                startContent={<FloppyDiskIcon size={16} />}
                isLoading={isLoading}
                className="w-full mt-4"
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