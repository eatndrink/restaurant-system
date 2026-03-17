'use client'

import type { Permission } from '@/lib/shared/types'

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
import { Tabs, Tab } from '@heroui/tabs'
import { Button } from '@heroui/button'
import { Input } from '@heroui/input'
import { Textarea } from '@heroui/input'
import {
    PlusIcon,
    FloppyDiskIcon,
    CheckIcon,
} from '@phosphor-icons/react'

import { useUpdateRole, usePermissions } from '@/lib/client/queries/role.query'
import { roleFormSchema, type RoleFormData } from '@/lib/client/validations/role-form.schema'
import { getPermissionDescription } from '@/lib/shared/utils/permissions/permission-descriptions'

interface EditRoleModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    role: any | null
}

interface PermissionOption extends Pick<Permission, 'id' | 'resource' | 'action'> { }

export default function EditRoleModal({
    isOpen,
    onClose,
    onSuccess,
    role,
}: EditRoleModalProps) {
    const updateRoleMutation = useUpdateRole()
    const { data: permissions = [] } = usePermissions()
    const permissionOptions: PermissionOption[] = permissions.map((permission) => ({
        id: permission.id,
        resource: permission.resource,
        action: permission.action
    }))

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
                permissionIds: role.permissions?.map((permission: any) => permission.id) || []
            })
        }
    }, [role, isOpen, reset])

    const groupedPermissions = React.useMemo(() => {
        const grouped = permissionOptions.reduce<Record<string, PermissionOption[]>>((acc, permission) => {
            if (!acc[permission.resource]) {
                acc[permission.resource] = []
            }
            acc[permission.resource].push(permission)
            return acc
        }, {})

        return Object.entries(grouped)
            .sort(([resourceA], [resourceB]) => resourceA.localeCompare(resourceB))
            .map(([resource, resourcePermissions]) => [
                resource,
                [...resourcePermissions].sort((a, b) => a.action.localeCompare(b.action))
            ] as const)
    }, [permissionOptions])

    const [selectedResource, setSelectedResource] = React.useState('')

    React.useEffect(() => {
        if (!groupedPermissions.length) {
            if (selectedResource) {
                setSelectedResource('')
            }
            return
        }

        if (!selectedResource || !groupedPermissions.some(([resource]) => resource === selectedResource)) {
            setSelectedResource(groupedPermissions[0][0])
        }
    }, [groupedPermissions, selectedResource])

    const permissionMap = React.useMemo(() => {
        return new Map(permissionOptions.map((permission) => [permission.id, permission]))
    }, [permissionOptions])

    const selectedPermissionDetails = watchedPermissionIds
        .map((permissionId) => permissionMap.get(permissionId))
        .filter((permission): permission is PermissionOption => Boolean(permission))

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
            // Error handled by mutation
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

    const toggleResourcePermissions = (resourcePermissions: PermissionOption[]) => {
        const resourcePermissionIds = resourcePermissions.map(permission => permission.id)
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
    const isSuperAdminRole = role?.name === 'Super Admin'

    const toTitleCase = (value: string) => value.replace(/^./, char => char.toUpperCase())

    const renderUsageList = (title: string, items: string[]) => {
        if (!items.length) {
            return null
        }

        return (
            <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-default-500">{title}</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-default-600 space-y-1">
                    {items.map(item => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </div>
        )
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="5xl"
            scrollBehavior="inside"
            isDismissable={!isLoading}
            isKeyboardDismissDisabled={isLoading}
            classNames={{
                base: 'mx-2 max-h-[92svh] overflow-hidden sm:mx-4',
                body: 'gap-5 overflow-x-hidden overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6',
                header: 'px-5 pt-5 pb-2 sm:px-6 sm:pt-6',
                footer: 'px-5 py-4 sm:px-6',
            }}
        >
            <ModalContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <ModalHeader className="flex flex-col gap-1">
                        <h2 className="text-xl font-semibold">Edit Role</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Update role details and in-app permissions for {role?.name}
                        </p>
                    </ModalHeader>

                    <ModalBody>
                        <Tabs
                            aria-label="Role setup sections"
                            variant="underlined"
                            classNames={{
                                base: 'w-full min-w-0',
                                tabList: 'w-full justify-start',
                                panel: 'overflow-hidden px-0 pt-4',
                            }}
                        >
                            <Tab key="role-details" title="Role Details">
                                <div className="grid min-h-0 grid-cols-1 gap-5 lg:grid-cols-[0.95fr_1.05fr]">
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
                                                    isDisabled={isSuperAdminRole}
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
                                                    minRows={4}
                                                    isDisabled={isSuperAdminRole}
                                                />
                                            )}
                                        />
                                    </div>

                                    <div className="rounded-lg bg-default-50 p-4">
                                        <h4 className="text-sm font-medium">Selected Permissions</h4>
                                        <p className="mt-1 text-sm text-default-600">
                                            {watchedPermissionIds.length} permissions selected
                                        </p>

                                        <div className="mt-3 max-h-[48svh] space-y-2 overflow-y-auto pr-1">
                                            {selectedPermissionDetails.length === 0 ? (
                                                <p className="text-xs text-default-500">
                                                    Select permissions from the Permission Configuration tab.
                                                </p>
                                            ) : (
                                                selectedPermissionDetails.map((permission) => {
                                                    const permissionDescription = getPermissionDescription(permission.resource, permission.action)
                                                    const permissionLabel = permissionDescription?.label ?? `${toTitleCase(permission.action)} ${permission.resource}`

                                                    return (
                                                        <div key={permission.id} className="rounded-lg border border-default-200 bg-content1 px-3 py-2">
                                                            <p className="text-xs font-semibold text-primary">
                                                                {permission.resource}.{permission.action}
                                                            </p>
                                                            <p className="text-xs text-default-600">{permissionLabel}</p>
                                                        </div>
                                                    )
                                                })
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Tab>

                            <Tab key="permission-configuration" title="Permission Configuration">
                                <div className="min-h-0 min-w-0">
                                    <div className="mb-2 flex items-center justify-between">
                                        <h4 className="text-sm font-medium">
                                            Permissions {errors.permissionIds && (
                                                <span className="text-danger">- {errors.permissionIds.message}</span>
                                            )}
                                        </h4>
                                    </div>

                                    <p className="mb-3 text-xs text-default-500">
                                        Choose a module from the left and configure all its permissions.
                                    </p>

                                    {groupedPermissions.length > 0 && (
                                        <Tabs
                                            selectedKey={selectedResource}
                                            onSelectionChange={(key) => setSelectedResource(String(key))}
                                            placement="start"
                                            variant="solid"
                                            radius="lg"
                                            classNames={{
                                                base: 'w-full min-w-0',
                                                tabList: 'max-h-[56svh] min-w-[190px] overflow-y-auto overflow-x-hidden p-2',
                                                tab: 'justify-start capitalize',
                                                panel: 'w-full min-w-0 overflow-hidden pl-4',
                                            }}
                                        >
                                            {groupedPermissions.map(([resource, resourcePermissions]) => {
                                                const resourcePermissionIds = resourcePermissions.map(permission => permission.id)
                                                const selectedCount = resourcePermissionIds.filter(id => watchedPermissionIds.includes(id)).length
                                                const allSelected = selectedCount === resourcePermissionIds.length

                                                return (
                                                    <Tab
                                                        key={resource}
                                                        title={
                                                            <div className="flex items-center gap-2">
                                                                <span>{resource}</span>
                                                                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                                                    {selectedCount}/{resourcePermissionIds.length}
                                                                </span>
                                                            </div>
                                                        }
                                                    >
                                                        <div className="min-w-0 space-y-3">
                                                            <div className="flex items-center justify-between rounded-lg border border-default-200 bg-default-50 px-3 py-2">
                                                                <p className="text-xs text-default-600">
                                                                    Configure <span className="font-semibold text-default-700">{resource}</span> permissions
                                                                </p>
                                                                <Button
                                                                    size="sm"
                                                                    variant="flat"
                                                                    color={allSelected ? 'danger' : 'primary'}
                                                                    onPress={() => toggleResourcePermissions(resourcePermissions)}
                                                                    isDisabled={isSuperAdminRole}
                                                                >
                                                                    {allSelected ? 'Deselect All' : 'Select All'}
                                                                </Button>
                                                            </div>

                                                            <div className="max-h-[56svh] space-y-3 overflow-y-auto pr-1">
                                                                {resourcePermissions.map((permission) => {
                                                                    const isSelected = watchedPermissionIds.includes(permission.id)
                                                                    const permissionDescription = getPermissionDescription(permission.resource, permission.action)
                                                                    const permissionLabel = permissionDescription?.label ?? `${toTitleCase(permission.action)} ${resource}`

                                                                    return (
                                                                        <div
                                                                            key={permission.id}
                                                                            className={`min-w-0 space-y-2 rounded-lg border p-3 ${isSelected ? 'border-primary/50 bg-primary/5' : 'border-default-200'}`}
                                                                        >
                                                                            <div className="flex items-center justify-between gap-3">
                                                                                <div className="min-w-0">
                                                                                    <p className="break-words text-sm font-medium">{permissionLabel}</p>
                                                                                    <p className="break-words text-xs font-medium uppercase tracking-wide text-default-500">
                                                                                        {permission.resource}.{permission.action}
                                                                                    </p>
                                                                                </div>
                                                                                <Button
                                                                                    variant={isSelected ? 'solid' : 'bordered'}
                                                                                    color={isSelected ? 'primary' : 'default'}
                                                                                    size="sm"
                                                                                    startContent={isSelected ? <CheckIcon size={12} /> : <PlusIcon size={12} />}
                                                                                    onPress={() => togglePermission(permission.id)}
                                                                                    isDisabled={isSuperAdminRole}
                                                                                >
                                                                                    {isSelected ? 'Allowed' : 'Allow'}
                                                                                </Button>
                                                                            </div>

                                                                            <p className="text-xs text-default-600">
                                                                                {permissionDescription?.description ?? `Allows ${permission.action} actions for ${resource}.`}
                                                                            </p>

                                                                            {permissionDescription?.details?.length ? (
                                                                                <div>
                                                                                    <p className="text-[11px] font-medium uppercase tracking-wide text-default-500">Capabilities</p>
                                                                                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-default-600">
                                                                                        {permissionDescription.details.map((detail) => (
                                                                                            <li key={detail}>{detail}</li>
                                                                                        ))}
                                                                                    </ul>
                                                                                </div>
                                                                            ) : null}

                                                                            {renderUsageList('Used in app', permissionDescription?.usage?.ui ?? [])}
                                                                            {renderUsageList('Important notes', permissionDescription?.usage?.conditions ?? [])}
                                                                        </div>
                                                                    )
                                                                })}
                                                            </div>
                                                        </div>
                                                    </Tab>
                                                )
                                            })}
                                        </Tabs>
                                    )}
                                </div>
                            </Tab>
                        </Tabs>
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
                            isDisabled={isSuperAdminRole}
                        >
                            Update Role
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}
