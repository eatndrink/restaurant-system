'use client'

import React from 'react'
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
} from '@heroui/modal'
import { Button } from '@heroui/button'
import { XCircleIcon as X } from '@phosphor-icons/react'

interface ConfirmAction {
    type: 'disable' | null
    tenant: any | null
}

interface TenantConfirmationModalsProps {
    confirmAction: ConfirmAction
    onCancel: () => void
    onConfirmDisable: () => void
    isDisabling: boolean
}

export default function TenantConfirmationModals({
    confirmAction,
    onCancel,
    onConfirmDisable,
    isDisabling,
}: TenantConfirmationModalsProps) {
    const { type, tenant } = confirmAction

    const isDisableModalOpen = type === 'disable' && tenant

    return (
        <>
            <Modal
                isOpen={isDisableModalOpen}
                onClose={onCancel}
                size="md"
                isDismissable={!isDisabling}
                isKeyboardDismissDisabled={isDisabling}
            >
                <ModalContent>
                    <ModalHeader className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-danger/10">
                                <X size={24} className="text-danger" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Disable Outlet</h2>
                                <p className="text-sm text-default-500 font-normal">
                                    This action will prevent users from accessing this outlet
                                </p>
                            </div>
                        </div>
                    </ModalHeader>

                    <ModalBody>
                        <div className="space-y-4">
                            <div className="p-4 bg-danger/5 rounded-lg border border-danger/20">
                                <p className="text-sm">
                                    Are you sure you want to disable <strong>{tenant?.name}</strong>?
                                </p>
                                <ul className="mt-3 text-sm text-default-600 space-y-1">
                                    <li>• Users will not be able to log in to this outlet</li>
                                    <li>• All POS operations will be blocked</li>
                                    <li>• Data will be preserved and can be restored later</li>
                                    <li>• You can re-enable this outlet at any time</li>
                                </ul>
                            </div>

                            <div className="p-4 bg-default-50 rounded-lg">
                                <div className="text-sm">
                                    <div className="font-medium mb-2">Outlet Details:</div>
                                    <div className="space-y-1 text-default-600">
                                        <div>Name: {tenant?.name}</div>
                                        <div>Slug: {tenant?.slug}</div>
                                        <div>Users: {tenant?._count?.users || 0} assigned</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </ModalBody>

                    <ModalFooter>
                        <Button
                            color="default"
                            variant="light"
                            onPress={onCancel}
                            isDisabled={isDisabling}
                        >
                            Cancel
                        </Button>
                        <Button
                            color="danger"
                            onPress={onConfirmDisable}
                            isLoading={isDisabling}
                            startContent={!isDisabling && <X size={16} />}
                        >
                            {isDisabling ? 'Disabling...' : 'Disable Outlet'}
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    )
}