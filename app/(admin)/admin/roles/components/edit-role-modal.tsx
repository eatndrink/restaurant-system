'use client'

import React from 'react'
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
import { Textarea } from '@heroui/input'
import { PlusIcon, FloppyDiskIcon, CheckIcon } from '@phosphor-icons/react'

import { useUpdateRole, usePermissions } from '@/lib/client/queries/role.query'
import { roleFormSchema, type RoleFormData } from '@/lib/client/validations/role-form.schema'

interface EditRoleModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    role: any | null
}

export default function EditRoleModal({
    isOpen,
    onClose,
    onSuccess,
    role,
}: EditRoleModalProps) {
    const updateRoleMutation = useUpdateRole()
    const { data: permissions = [] } = usePermissions()

    const {
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<RoleFormData>({
        resolver: zodResolver(roleFormSchema),
        defaultValues: {
            name: '',
            description: '',
            permissionIds: []
        }
    })

    const watchedPermissionIds = watch('permissionIds')

    React.useEffect(() => {
        if (role && isOpen) {
            reset({
                name: role.name || '',
                description: role.description || '',
                permissionIds: role.permissions?.map((p: any) => p.id) || []
            })
        }
    }, [role, isOpen, reset])

    const groupedPermissions = permissions.reduce((acc: any, permission: any) => {
        if (!acc[permission.resource]) {
            acc[permission.resource] = []
        }
        acc[permission.resource].push(permission)
        return acc
    }, {})

    const handleClose = () => {
        reset()
        onClose()
    }

    const onSubmit = async (data: RoleFormData) => {
        if (!role) return

        try {
            await updateRoleMutation.mutateAsync({
                id: role.id,
                data: {
                    name: data.name,
                    description: data.description,
                    permissionIds: data.permissionIds
                }
            })
            handleClose()
            onSuccess()
        } catch {
        }
    }

    const togglePermission = (permissionId: string) => {
        const current = watchedPermissionIds
        const isSelected = current.includes(permissionId)

        if (isSelected) {
            setValue('permissionIds', current.filter(id => id !== permissionId))
        } else {
            setValue('permissionIds', [...current, permissionId])
        }
    }

    const toggleResourcePermissions = (resource: string, resourcePermissions: any[]) => {
        const resourcePermissionIds = resourcePermissions.map(p => p.id)
        const current = watchedPermissionIds
        const allSelected = resourcePermissionIds.every(id => current.includes(id))

        if (allSelected) {
            setValue('permissionIds', current.filter(id => !resourcePermissionIds.includes(id)))
        } else {
            const newIds = [...current.filter(id => !resourcePermissionIds.includes(id)), ...resourcePermissionIds]
            setValue('permissionIds', newIds)
        }
    }

    const isLoading = isSubmitting || updateRoleMutation.isPending

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="4xl"
            scrollBehavior="inside"
            isDismissable={!isLoading}
            isKeyboardDismissDisabled={isLoading}
        >
            <ModalContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <ModalHeader className="flex flex-col gap-1">
                        <h2 className="text-xl font-semibold">Edit Role</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Update role details and permissions for {role?.name}
                        </p>
                    </ModalHeader>

                    <ModalBody className="gap-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Role Name"
                                            placeholder="Enter role name"
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.name?.message}
                                            isInvalid={!!errors.name}
                                            variant="flat"
                                            isDisabled={role?.name === 'Super Admin'}
                                        />
                                    )}
                                />

                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field }) => (
                                        <Textarea
                                            label="Description"
                                            placeholder="Enter role description"
                                            value={field.value || ''}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.description?.message}
                                            isInvalid={!!errors.description}
                                            variant="flat"
                                            minRows={3}
                                        />
                                    )}
                                />

                                <div className="p-4 bg-default-50 rounded-lg">
                                    <h4 className="text-sm font-medium mb-2">Selected Permissions</h4>
                                    <div className="text-sm text-default-600">
                                        {watchedPermissionIds.length} permissions selected
                                    </div>
                                    {watchedPermissionIds.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {watchedPermissionIds.slice(0, 6).map(id => {
                                                const permission = permissions.find(p => p.id === id)
                                                return permission ? (
                                                    <span key={id} className="px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                                                        {permission.action}
                                                    </span>
                                                ) : null
                                            })}
                                            {watchedPermissionIds.length > 6 && (
                                                <span className="px-2 py-1 text-xs bg-default-100 text-default-600 rounded">
                                                    +{watchedPermissionIds.length - 6} more
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-medium">
                                        Permissions {errors.permissionIds && (
                                            <span className="text-danger">- {errors.permissionIds.message}</span>
                                        )}
                                    </h4>
                                </div>

                                <div className="space-y-4 max-h-80 overflow-y-auto">
                                    {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => {
                                        const resourcePermissionIds = (resourcePermissions as any[]).map(p => p.id)
                                        const selectedCount = resourcePermissionIds.filter(id =>
                                            watchedPermissionIds.includes(id)
                                        ).length
                                        const allSelected = selectedCount === resourcePermissionIds.length

                                        return (
                                            <div key={resource} className="border border-default-200 rounded-lg p-3">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <h5 className="font-medium capitalize text-sm">
                                                            {resource}
                                                        </h5>
                                                        <span className={`px-2 py-1 text-xs rounded ${selectedCount > 0 ? "bg-primary/10 text-primary" : "bg-default-100 text-default-600"
                                                            }`}>
                                                            {selectedCount}/{resourcePermissionIds.length}
                                                        </span>
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        variant="flat"
                                                        color={allSelected ? "danger" : "primary"}
                                                        onPress={() => toggleResourcePermissions(resource, resourcePermissions as any[])}
                                                        isDisabled={role?.name === 'Super Admin'}
                                                    >
                                                        {allSelected ? 'Deselect All' : 'Select All'}
                                                    </Button>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    {(resourcePermissions as any[]).map((permission) => {
                                                        const isSelected = watchedPermissionIds.includes(permission.id)

                                                        return (
                                                            <Button
                                                                key={permission.id}
                                                                variant={isSelected ? "solid" : "bordered"}
                                                                color={isSelected ? "primary" : "default"}
                                                                size="sm"
                                                                className="justify-start"
                                                                startContent={isSelected ? <CheckIcon size={12} /> : <PlusIcon size={12} />}
                                                                onPress={() => togglePermission(permission.id)}
                                                                isDisabled={role?.name === 'Super Admin'}
                                                            >
                                                                {permission.action.charAt(0).toUpperCase() + permission.action.slice(1)}
                                                            </Button>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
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
                            isDisabled={role?.name === 'Super Admin'}
                        >
                            Update Role
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}
