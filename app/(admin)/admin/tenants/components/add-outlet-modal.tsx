'use client'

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
import { Textarea } from '@heroui/input'
import { FloppyDiskIcon } from '@phosphor-icons/react'

import { useCreateTenant } from '@/lib/client/queries/tenant.query'
import { tenantFormSchema, type TenantFormData } from '@/lib/client/validations/tenant-form.schema'
import { generateAuthCode, normalizeAuthCode } from '@/lib/shared/utils/auth-identifier.utils'

interface AddOutletModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export default function AddOutletModal({
    isOpen,
    onClose,
    onSuccess,
}: AddOutletModalProps) {
    const createTenantMutation = useCreateTenant()
    const lastGeneratedLoginCode = useRef('')

    const {
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<TenantFormData>({
        resolver: zodResolver(tenantFormSchema),
        defaultValues: {
            name: '',
            slug: '',
            loginCode: '',
            address: '',
            phone: '',
            currency: 'PKR',
            taxRate: 0.0
        }
    })

    const watchedName = watch('name')

    useEffect(() => {
        if (watchedName) {
            const slug = watchedName
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, '')
                .replace(/\s+/g, '-')
                .replace(/^-+|-+$/g, '')
            setValue('slug', slug)
            const generatedLoginCode = generateAuthCode(watchedName, 'OUTLET')
            const currentLoginCode = watch('loginCode')

            if (!currentLoginCode || currentLoginCode === lastGeneratedLoginCode.current) {
                setValue('loginCode', generatedLoginCode)
                lastGeneratedLoginCode.current = generatedLoginCode
            }
        }
    }, [watchedName, setValue, watch])

    const handleClose = () => {
        reset()
        onClose()
    }

    const onSubmit = async (data: TenantFormData) => {
        try {
            await createTenantMutation.mutateAsync({
                name: data.name,
                slug: data.slug,
                loginCode: normalizeAuthCode(data.loginCode),
                address: data.address || '',
                phone: data.phone || '',
                currency: data.currency,
                taxRate: data.taxRate || 0.0
            })
            handleClose()
            onSuccess()
        } catch {
            // Error handled by mutation
        }
    }

    const isLoading = isSubmitting || createTenantMutation.isPending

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
                        <h2 className="text-xl font-semibold">Create New Outlet</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Configure outlet details and initial settings
                        </p>
                    </ModalHeader>

                    <ModalBody className="gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="text-sm font-medium">Basic Information</h4>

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
                                            description="Used for API identification (auto-generated from name)"
                                        />
                                    )}
                                />

                                <Controller
                                    name="loginCode"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Login Code"
                                            placeholder="OUTLET01"
                                            value={field.value}
                                            onChange={(event) => field.onChange(normalizeAuthCode(event.target.value))}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.loginCode?.message}
                                            isInvalid={!!errors.loginCode}
                                            variant="flat"
                                            description="Used by staff on the public login screen"
                                        />
                                    )}
                                />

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
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-sm font-medium">Initial Settings</h4>

                                <Controller
                                    name="currency"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Currency"
                                            placeholder="PKR"
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.currency?.message}
                                            isInvalid={!!errors.currency}
                                            variant="flat"
                                            description="Default currency for this outlet"
                                        />
                                    )}
                                />

                                <Controller
                                    name="taxRate"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            label="Tax Rate"
                                            placeholder="0.15"
                                            type="number"
                                            step="0.01"
                                            value={field.value?.toString() || '0'}
                                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                            onBlur={field.onBlur}
                                            errorMessage={errors.taxRate?.message}
                                            isInvalid={!!errors.taxRate}
                                            variant="flat"
                                            description="Tax rate as decimal (0.15 = 15%)"
                                            endContent={
                                                <span className="text-default-400 text-sm">
                                                    {((field.value || 0) * 100).toFixed(1)}%
                                                </span>
                                            }
                                        />
                                    )}
                                />

                                <div className="p-4 bg-default-50 rounded-lg">
                                    <h5 className="text-sm font-medium mb-2">Settings Preview</h5>
                                    <div className="text-sm text-default-600 space-y-1">
                                        <div>Currency: {watch('currency') || 'PKR'}</div>
                                        <div>Tax Rate: {((watch('taxRate') || 0) * 100).toFixed(1)}%</div>
                                    </div>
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
                        >
                            Create Outlet
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}
