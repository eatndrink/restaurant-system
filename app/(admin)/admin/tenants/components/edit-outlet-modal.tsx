'use client'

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
import { Textarea } from '@heroui/input'
import { Switch } from '@heroui/switch'
import { FloppyDisk as FloppyDiskIcon } from '@phosphor-icons/react'

import { useUpdateTenant } from '@/lib/client/queries/tenant.query'
import { editTenantFormSchema, type EditTenantFormData } from '@/lib/client/validations/tenant-form.schema'

interface EditOutletModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    tenant: any
}

export default function EditOutletModal({
    isOpen,
    onClose,
    onSuccess,
    tenant,
}: EditOutletModalProps) {
    const updateTenantMutation = useUpdateTenant()


    const {
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<EditTenantFormData>({
        resolver: zodResolver(editTenantFormSchema),
        defaultValues: {
            name: '',
            slug: '',
            address: '',
            phone: '',
            currency: 'PKR',
            taxRate: 0.0,
            isActive: true
        }
    })

    useEffect(() => {
        if (tenant && isOpen) {
            reset({
                name: tenant.name || '',
                slug: tenant.slug || '',
                address: tenant.address || '',
                phone: tenant.phone || '',
                currency: tenant.settings?.currency || 'PKR',
                taxRate: tenant.settings?.taxRate || 0.0,
                isActive: tenant.isActive ?? true
            })
        }
    }, [tenant, isOpen, reset])

    const watchedName = watch('name')

    useEffect(() => {
        if (watchedName && tenant?.name !== watchedName) {
            const slug = watchedName
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, '')
                .replace(/\s+/g, '-')
                .replace(/^-+|-+$/g, '')
            setValue('slug', slug)
        }
    }, [watchedName, setValue, tenant?.name])

    const handleClose = () => {
        reset()
        onClose()
    }

    const onSubmit = async (data: EditTenantFormData) => {
        try {
            await updateTenantMutation.mutateAsync({
                id: tenant.id,
                data: {
                    name: data.name,
                    slug: data.slug,
                    address: data.address,
                    phone: data.phone,
                    isActive: data.isActive
                }
            })
            handleClose()
            onSuccess()
        } catch {
            // Error handled by mutation
        }
    }

    const isLoading = isSubmitting || updateTenantMutation.isPending

    if (!tenant) return null

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="2xl"
            scrollBehavior="inside"
            isDismissable={!isLoading}
            isKeyboardDismissDisabled={isLoading}
        >
            <ModalContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <ModalHeader className="flex flex-col gap-1">
                        <h2 className="text-xl font-semibold">Edit Outlet</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Update outlet information and status
                        </p>
                    </ModalHeader>

                    <ModalBody className="gap-6">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-default-50 rounded-lg">
                                <div>
                                    <h4 className="text-sm font-medium">Outlet Status</h4>
                                    <p className="text-xs text-default-500">
                                        Disabled outlets prevent user login and operations
                                    </p>
                                </div>
                                <Controller
                                    name="isActive"
                                    control={control}
                                    render={({ field }) => (
                                        <Switch
                                            isSelected={field.value}
                                            onValueChange={field.onChange}
                                            color="success"
                                        >
                                            {field.value ? 'Active' : 'Disabled'}
                                        </Switch>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Outlet Name"
                                            placeholder="Enter outlet name"
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.name?.message}
                                            isInvalid={!!errors.name}
                                            variant="flat"
                                            isRequired
                                        />
                                    )}
                                />

                                <Controller
                                    name="slug"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Slug"
                                            placeholder="outlet-identifier"
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.slug?.message}
                                            isInvalid={!!errors.slug}
                                            variant="flat"
                                            description="Used for API identification"
                                            isRequired
                                        />
                                    )}
                                />
                            </div>

                            <Controller
                                name="address"
                                control={control}
                                render={({ field }) => (
                                    <Textarea
                                        label="Address"
                                        placeholder="Enter outlet address"
                                        value={field.value || ''}
                                        onChange={field.onChange}
                                        onBlur={field.onBlur}
                                        errorMessage={errors.address?.message}
                                        isInvalid={!!errors.address}
                                        variant="flat"
                                        minRows={2}
                                    />
                                )}
                            />

                            <Controller
                                name="phone"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        label="Phone Number"
                                        placeholder="Enter phone number"
                                        value={field.value || ''}
                                        onChange={field.onChange}
                                        onBlur={field.onBlur}
                                        errorMessage={errors.phone?.message}
                                        isInvalid={!!errors.phone}
                                        variant="flat"
                                    />
                                )}
                            />

                            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                                <h5 className="text-sm font-medium text-primary mb-2">Settings Management</h5>
                                <p className="text-xs text-default-600">
                                    To modify outlet settings (currency, tax rates, receipt templates),
                                    use the Settings button from the outlet card.
                                </p>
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
                        >
                            Update Outlet
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}