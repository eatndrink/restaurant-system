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
import { FloppyDisk as FloppyDiskIcon } from '@phosphor-icons/react'

import { useUpdateTenantSettings } from '@/lib/client/queries/tenant.query'
import { tenantSettingsFormSchema, type TenantSettingsFormData } from '@/lib/client/validations/tenant-form.schema'

interface OutletSettingsModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    tenant: any
}

export default function OutletSettingsModal({
    isOpen,
    onClose,
    onSuccess,
    tenant,
}: OutletSettingsModalProps) {
    const updateSettingsMutation = useUpdateTenantSettings()

    const {
        control,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<TenantSettingsFormData>({
        resolver: zodResolver(tenantSettingsFormSchema),
        defaultValues: {
            currency: 'PKR',
            taxRate: 0.0,
            serviceCharge: 0.0,
            receiptHeader: '',
            receiptFooter: ''
        }
    })

    useEffect(() => {
        if (tenant?.settings && isOpen) {
            reset({
                currency: tenant.settings.currency || 'PKR',
                taxRate: tenant.settings.taxRate || 0.0,
                serviceCharge: tenant.settings.serviceCharge || 0.0,
                receiptHeader: tenant.settings.receiptHeader || '',
                receiptFooter: tenant.settings.receiptFooter || ''
            })
        }
    }, [tenant, isOpen, reset])

    const handleClose = () => {
        reset()
        onClose()
    }

    const onSubmit = async (data: TenantSettingsFormData) => {
        try {
            await updateSettingsMutation.mutateAsync({
                tenantId: tenant.id,
                data
            })
            handleClose()
            onSuccess()
        } catch {
            // Error handled by mutation
        }
    }

    const isLoading = isSubmitting || updateSettingsMutation.isPending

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
                        <h2 className="text-xl font-semibold">Outlet Settings</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Configure {tenant.name} outlet preferences and receipt templates
                        </p>
                    </ModalHeader>

                    <ModalBody className="gap-6">
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-sm font-medium mb-4">Financial Settings</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                </div>

                                <div className="mt-4">
                                    <Controller
                                        name="serviceCharge"
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                label="Service Charge"
                                                placeholder="0.10"
                                                type="number"
                                                min="0"
                                                max="1"
                                                step="0.01"
                                                value={field.value?.toString() || '0'}
                                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                                onBlur={field.onBlur}
                                                errorMessage={errors.serviceCharge?.message}
                                                isInvalid={!!errors.serviceCharge}
                                                variant="flat"
                                                description="Service charge as decimal (0.10 = 10%)"
                                                endContent={
                                                    <span className="text-default-400 text-sm">
                                                        {((field.value || 0) * 100).toFixed(1)}%
                                                    </span>
                                                }
                                                className="max-w-sm"
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium mb-4">Receipt Templates</h4>
                                <div className="space-y-4">
                                    <Controller
                                        name="receiptHeader"
                                        control={control}
                                        render={({ field }) => (
                                            <Textarea
                                                label="Receipt Header"
                                                placeholder="Enter header text for receipts"
                                                value={field.value || ''}
                                                onChange={field.onChange}
                                                onBlur={field.onBlur}
                                                errorMessage={errors.receiptHeader?.message}
                                                isInvalid={!!errors.receiptHeader}
                                                variant="flat"
                                                minRows={3}
                                                description="Text that appears at the top of receipts"
                                            />
                                        )}
                                    />

                                    <Controller
                                        name="receiptFooter"
                                        control={control}
                                        render={({ field }) => (
                                            <Textarea
                                                label="Receipt Footer"
                                                placeholder="Enter footer text for receipts"
                                                value={field.value || ''}
                                                onChange={field.onChange}
                                                onBlur={field.onBlur}
                                                errorMessage={errors.receiptFooter?.message}
                                                isInvalid={!!errors.receiptFooter}
                                                variant="flat"
                                                minRows={3}
                                                description="Text that appears at the bottom of receipts"
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="p-4 bg-default-50 rounded-lg">
                                <h5 className="text-sm font-medium mb-2">Settings Preview</h5>
                                <div className="text-sm text-default-600 space-y-1">
                                    <div>Currency: {watch('currency') || 'PKR'}</div>
                                    <div>Tax Rate: {((watch('taxRate') || 0) * 100).toFixed(1)}%</div>
                                    <div>Service Charge: {((watch('serviceCharge') || 0) * 100).toFixed(1)}%</div>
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
                            Save Settings
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}