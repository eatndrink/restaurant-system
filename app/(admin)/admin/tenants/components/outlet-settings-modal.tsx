'use client'

import type { WorkflowTemplate } from '@prisma/client'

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
import { Tabs, Tab } from '@heroui/tabs'
import { RadioGroup, Radio } from '@heroui/radio'
import { Select, SelectItem } from '@heroui/select'
import { Switch } from '@heroui/switch'
import { FloppyDiskIcon, ArrowRightIcon } from '@phosphor-icons/react'

import { useUpdateTenantSettings } from '@/lib/client/queries/tenant.query'
import { useMediaUploadField } from '@/lib/client/hooks/useMediaUploadField'
import { ManagedImageUploadField } from '@/components/media/ManagedImageUploadField'
import { tenantSettingsFormSchema, type TenantSettingsFormData } from '@/lib/client/validations/tenant-form.schema'
import {
    WORKFLOW_TEMPLATE_OPTIONS,
    WORKFLOW_STATUS_FLOWS,
    ORDER_STATUS_LABELS
} from '@/lib/shared/constants'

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

    const logoField = useMediaUploadField({
        entityType: 'TENANT_LOGO',
        initialUrl: tenant?.settings?.receiptLogoUrl ?? null,
        targetTenantId: tenant?.id,
    })

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting, isDirty },
    } = useForm<TenantSettingsFormData>({
        resolver: zodResolver(tenantSettingsFormSchema),
        defaultValues: {
            currency: 'PKR',
            taxRate: 0.0,
            serviceCharge: 0.0,
            receiptHeader: '',
            receiptFooter: '',
            workflowTemplate: 'STANDARD',
            orderLockStatus: 'CONFIRMED',
            enableRealtimeOrders: true,
            enablePWAPrompt: true,
            enableTableManagement: true,
            enableExpenseTracking: true,
            enableSelfServiceDisplay: false,
            displayPin: null,
            defaultPrepTime: 15,
            queueIncrement: 3,
            maxQueueAdd: 30,
            maxWaitTime: 45,
        }
    })

    useEffect(() => {
        if (tenant?.settings && isOpen) {
            reset({
                currency: tenant.settings.currency || 'PKR',
                taxRate: tenant.settings.taxRate || 0.0,
                serviceCharge: tenant.settings.serviceCharge || 0.0,
                receiptHeader: tenant.settings.receiptHeader || '',
                receiptFooter: tenant.settings.receiptFooter || '',
                workflowTemplate: tenant.settings.workflowTemplate || 'STANDARD',
                orderLockStatus: tenant.settings.orderLockStatus || 'CONFIRMED',
                enableRealtimeOrders: tenant.settings.enableRealtimeOrders ?? true,
                enablePWAPrompt: tenant.settings.enablePWAPrompt ?? true,
                enableTableManagement: tenant.settings.enableTableManagement ?? true,
                enableExpenseTracking: tenant.settings.enableExpenseTracking ?? true,
                enableSelfServiceDisplay: tenant.settings.enableSelfServiceDisplay ?? false,
                displayPin: null,
                defaultPrepTime: tenant.settings.defaultPrepTime ?? 15,
                queueIncrement: tenant.settings.queueIncrement ?? 3,
                maxQueueAdd: tenant.settings.maxQueueAdd ?? 30,
                maxWaitTime: tenant.settings.maxWaitTime ?? 45,
            })
        }
    }, [tenant, isOpen, reset])

    const handleClose = () => {
        reset()
        void logoField.discardChanges(tenant?.settings?.receiptLogoUrl ?? null)
        onClose()
    }

    const onSubmit = async (data: TenantSettingsFormData) => {
        try {
            await updateSettingsMutation.mutateAsync({
                tenantId: tenant.id,
                data: {
                    ...data,
                    receiptLogoUploadId: logoField.pendingUploadId || undefined,
                    removeReceiptLogo: logoField.removeExisting || undefined,
                }
            })
            logoField.markCommitted()
            handleClose()
            onSuccess()
        } catch {
            // Error handled by mutation
        }
    }

    const isLoading = isSubmitting || updateSettingsMutation.isPending || logoField.isBusy
    const hasLogoChanges = Boolean(logoField.pendingUploadId) || logoField.removeExisting
    const selectedWorkflow = watch('workflowTemplate') || 'STANDARD'
    const selectedLockStatus = watch('orderLockStatus')
    const workflowStatuses =
        (WORKFLOW_STATUS_FLOWS[selectedWorkflow as WorkflowTemplate] ?? WORKFLOW_STATUS_FLOWS.STANDARD) as TenantSettingsFormData['orderLockStatus'][]

    useEffect(() => {
        if (selectedLockStatus && workflowStatuses.includes(selectedLockStatus)) {
            return
        }

        const defaultLockStatus = workflowStatuses[0]
        if (defaultLockStatus) {
            setValue('orderLockStatus', defaultLockStatus, { shouldDirty: Boolean(selectedLockStatus) })
        }
    }, [selectedLockStatus, setValue, workflowStatuses])

    const bodyRef = useRef<HTMLDivElement>(null)

    if (!tenant) return null

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            size="3xl"
            scrollBehavior="inside"
            isDismissable={!isLoading}
            isKeyboardDismissDisabled={isLoading}
        >
            <ModalContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <ModalHeader className="flex flex-col gap-1">
                        <h2 className="text-xl font-semibold">Outlet Settings</h2>
                        <p className="text-sm text-default-500 font-normal">
                            Configure {tenant.name} outlet preferences and workflows
                        </p>
                    </ModalHeader>

                    <ModalBody className="gap-6">
                      <div ref={bodyRef}>
                        <Tabs
                            variant="solid"
                            radius="lg"
                        >
                            <Tab key="financial" title="Financial">
                                <div className="space-y-6 py-4">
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

                                    <div className="p-4 bg-default-50 rounded-lg">
                                        <h5 className="text-sm font-medium mb-2">Settings Preview</h5>
                                        <div className="text-sm text-default-600 space-y-1">
                                            <div>Currency: {watch('currency') || 'PKR'}</div>
                                            <div>Tax Rate: {((watch('taxRate') || 0) * 100).toFixed(1)}%</div>
                                            <div>Service Charge: {((watch('serviceCharge') || 0) * 100).toFixed(1)}%</div>
                                        </div>
                                    </div>
                                </div>
                            </Tab>

                            <Tab key="workflow" title="Workflow">
                                <div className="space-y-6 py-4">
                                    <div>
                                        <h4 className="text-sm font-medium mb-2">Order Workflow Configuration</h4>
                                        <p className="text-xs text-default-500 mb-4">
                                            Select the order status flow that best matches your operations
                                        </p>

                                        <Controller
                                            name="workflowTemplate"
                                            control={control}
                                            render={({ field }) => (
                                                <RadioGroup
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                    classNames={{
                                                        wrapper: "gap-3",
                                                    }}
                                                >
                                                    {WORKFLOW_TEMPLATE_OPTIONS.map((option) => {
                                                        const Icon = option.icon
                                                        return (
                                                            <Radio
                                                                key={option.value}
                                                                value={option.value}
                                                                isDisabled={option.disabled}
                                                                classNames={{
                                                                    base: `inline-flex m-0 bg-content1 hover:bg-content2 items-center justify-between
                                                                    flex-row-reverse max-w-full cursor-pointer rounded-lg gap-3 p-3 border-2
                                                                    border-default-200 data-[selected=true]:border-primary ${option.disabled ? 'opacity-50' : ''}`,
                                                                    label: "text-sm font-medium",
                                                                }}
                                                            >
                                                                <div className="flex items-center gap-3 w-full">
                                                                    <div className={`p-2 rounded-lg bg-${option.color}/10 flex-shrink-0`}>
                                                                        <Icon size={20} weight="duotone" className={`text-${option.color}`} />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="font-semibold text-sm">{option.label}</div>
                                                                        <div className="text-xs text-default-500">{option.description}</div>
                                                                    </div>
                                                                </div>
                                                            </Radio>
                                                        )
                                                    })}
                                                </RadioGroup>
                                            )}
                                        />

                                        <div className="mt-6">
                                            <Controller
                                                name="orderLockStatus"
                                                control={control}
                                                render={({ field }) => (
                                                    <Select
                                                        label="Lock order at status"
                                                        placeholder="Select lock status"
                                                        description="Item edits and cancellation are blocked once an order reaches this status."
                                                        selectedKeys={field.value ? new Set([field.value]) : new Set()}
                                                        onSelectionChange={(keys) => {
                                                            const selectedValue = Array.from(keys as Set<string>)[0] || ''
                                                            field.onChange(selectedValue)
                                                        }}
                                                        isInvalid={!!errors.orderLockStatus}
                                                        errorMessage={errors.orderLockStatus?.message}
                                                        variant="flat"
                                                        className="max-w-md"
                                                        {...(bodyRef.current && { popoverProps: { portalContainer: bodyRef.current } })}
                                                    >
                                                        {workflowStatuses.map((status) => (
                                                            <SelectItem key={status}>
                                                                {ORDER_STATUS_LABELS[status]}
                                                            </SelectItem>
                                                        ))}
                                                    </Select>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    <div className="p-4 bg-default-50 rounded-lg">
                                        <h5 className="text-sm font-medium mb-3">Workflow Preview</h5>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {workflowStatuses.map((status, index, array) => (
                                                <React.Fragment key={status}>
                                                    <div className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-medium rounded-lg">
                                                        {ORDER_STATUS_LABELS[status as keyof typeof ORDER_STATUS_LABELS]}
                                                    </div>
                                                    {index < array.length - 1 && (
                                                        <ArrowRightIcon size={14} className="text-default-400" weight="bold" />
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </div>
                                        <p className="text-xs text-default-500 mt-3">
                                            {workflowStatuses.length} steps total. Orders lock at{' '}
                                            {ORDER_STATUS_LABELS[(selectedLockStatus || workflowStatuses[0]) as keyof typeof ORDER_STATUS_LABELS]}.
                                        </p>
                                    </div>
                                </div>
                            </Tab>

                            <Tab key="receipts" title="Receipts">
                                <div className="space-y-6 py-4">
                                    <div>
                                        <h4 className="text-sm font-medium mb-4">Receipt Logo</h4>
                                        <ManagedImageUploadField
                                            label="Receipt Logo"
                                            description="Logo displayed at the top of printed receipts (recommended: 144×144 to 192×192 PNG)"
                                            alt={`${tenant.name} receipt logo`}
                                            layout="compact"
                                            disabled={isLoading}
                                            displayUrl={logoField.displayUrl}
                                            preparedUpload={logoField.preparedUpload}
                                            isPreparing={logoField.isPreparing}
                                            isCompleting={logoField.isCompleting}
                                            onPrepareUpload={logoField.prepareUpload}
                                            onUploadSuccess={logoField.handleUploadSuccess}
                                            onWidgetClose={logoField.handleWidgetClose}
                                            onRemoveImage={logoField.removeImage}
                                            removeExisting={logoField.removeExisting}
                                        />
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
                                </div>
                            </Tab>

                            <Tab key="features" title="Features">
                                <div className="space-y-6 py-4">
                                    <div>
                                        <h4 className="text-sm font-medium mb-4">Feature Toggles</h4>
                                        <div className="space-y-4">
                                            <Controller
                                                name="enableRealtimeOrders"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="flex items-center justify-between p-4 bg-content1 border border-default-200 rounded-lg">
                                                        <div>
                                                            <p className="text-sm font-medium">Real-time Orders</p>
                                                            <p className="text-xs text-default-500">
                                                                Live order updates via WebSocket. Requires the socket server to be deployed.
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            isSelected={field.value ?? true}
                                                            onValueChange={field.onChange}
                                                            size="sm"
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="enablePWAPrompt"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="flex items-center justify-between p-4 bg-content1 border border-default-200 rounded-lg">
                                                        <div>
                                                            <p className="text-sm font-medium">PWA Install Prompt</p>
                                                            <p className="text-xs text-default-500">
                                                                Show a banner prompting staff to install the app on their device.
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            isSelected={field.value ?? true}
                                                            onValueChange={field.onChange}
                                                            size="sm"
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="enableTableManagement"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="flex items-center justify-between p-4 bg-content1 border border-default-200 rounded-lg">
                                                        <div>
                                                            <p className="text-sm font-medium">Table Management</p>
                                                            <p className="text-xs text-default-500">
                                                                Enable dine-in table tracking and floor management. Disabling hides the Tables tab and removes the Dine In order type.
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            isSelected={field.value ?? true}
                                                            onValueChange={field.onChange}
                                                            size="sm"
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="enableExpenseTracking"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="flex items-center justify-between p-4 bg-content1 border border-default-200 rounded-lg">
                                                        <div>
                                                            <p className="text-sm font-medium">Expense Tracking</p>
                                                            <p className="text-xs text-default-500">
                                                                Log and categorize daily expenses. Disabling hides the Expenses tabs in Cash Book.
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            isSelected={field.value ?? true}
                                                            onValueChange={field.onChange}
                                                            size="sm"
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="enableSelfServiceDisplay"
                                                control={control}
                                                render={({ field }) => (
                                                    <div className="flex items-center justify-between p-4 bg-content1 border border-default-200 rounded-lg">
                                                        <div>
                                                            <p className="text-sm font-medium">Self-Service Display</p>
                                                            <p className="text-xs text-default-500">
                                                                Enable the customer-facing display board for order token tracking. Requires real-time orders to be enabled.
                                                            </p>
                                                        </div>
                                                        <Switch
                                                            isSelected={field.value ?? false}
                                                            onValueChange={field.onChange}
                                                            size="sm"
                                                        />
                                                    </div>
                                                )}
                                            />

                                            {watch('enableSelfServiceDisplay') && (
                                                <Controller
                                                    name="displayPin"
                                                    control={control}
                                                    render={({ field }) => (
                                                        <div className="p-4 bg-default-50 rounded-lg border border-default-200">
                                                            <Input
                                                                label="Display PIN"
                                                                placeholder="Enter 4-6 digit PIN"
                                                                type="password"
                                                                maxLength={6}
                                                                value={field.value || ''}
                                                                onChange={field.onChange}
                                                                onBlur={field.onBlur}
                                                                errorMessage={errors.displayPin?.message}
                                                                isInvalid={!!errors.displayPin}
                                                                variant="flat"
                                                                description="PIN required to connect the display board. Open /display on the TV browser to connect."
                                                            />
                                                        </div>
                                                    )}
                                                />
                                            )}

                                            {/* Wait Time Settings */}
                                            <div className="space-y-3">
                                                <p className="text-sm font-medium text-default-700">Wait Time Estimation</p>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <Controller
                                                        name="defaultPrepTime"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <Input
                                                                {...field}
                                                                type="number"
                                                                label="Default Prep Time"
                                                                value={field.value?.toString() || '15'}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 15)}
                                                                isInvalid={!!errors.defaultPrepTime}
                                                                errorMessage={errors.defaultPrepTime?.message}
                                                                variant="flat"
                                                                min={1}
                                                                max={120}
                                                                endContent={<span className="text-default-400 text-xs">min</span>}
                                                                description="Fallback when product has no prep time"
                                                            />
                                                        )}
                                                    />
                                                    <Controller
                                                        name="queueIncrement"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <Input
                                                                {...field}
                                                                type="number"
                                                                label="Queue Increment"
                                                                value={field.value?.toString() || '3'}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 3)}
                                                                isInvalid={!!errors.queueIncrement}
                                                                errorMessage={errors.queueIncrement?.message}
                                                                variant="flat"
                                                                min={0}
                                                                max={30}
                                                                endContent={<span className="text-default-400 text-xs">min</span>}
                                                                description="Extra minutes per order ahead in queue"
                                                            />
                                                        )}
                                                    />
                                                    <Controller
                                                        name="maxQueueAdd"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <Input
                                                                {...field}
                                                                type="number"
                                                                label="Max Queue Overhead"
                                                                value={field.value?.toString() || '30'}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                                                                isInvalid={!!errors.maxQueueAdd}
                                                                errorMessage={errors.maxQueueAdd?.message}
                                                                variant="flat"
                                                                min={0}
                                                                max={120}
                                                                endContent={<span className="text-default-400 text-xs">min</span>}
                                                                description="Cap on queue-based time addition"
                                                            />
                                                        )}
                                                    />
                                                    <Controller
                                                        name="maxWaitTime"
                                                        control={control}
                                                        render={({ field }) => (
                                                            <Input
                                                                {...field}
                                                                type="number"
                                                                label="Max Wait Time"
                                                                value={field.value?.toString() || '45'}
                                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 45)}
                                                                isInvalid={!!errors.maxWaitTime}
                                                                errorMessage={errors.maxWaitTime?.message}
                                                                variant="flat"
                                                                min={1}
                                                                max={180}
                                                                endContent={<span className="text-default-400 text-xs">min</span>}
                                                                description="Absolute ceiling for estimated wait"
                                                            />
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Tab>
                        </Tabs>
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
                            isDisabled={(!isDirty && !hasLogoChanges) || isLoading}
                        >
                            Save Settings
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    )
}
