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
import { TrashIcon, WarningCircleIcon, UsersIcon } from '@phosphor-icons/react'

interface ConfirmAction {
    type: 'delete' | null
    role: any | null
}

interface RoleConfirmationModalsProps {
    confirmAction: ConfirmAction
    onCancel: () => void
    onConfirmDelete: () => void
    isDeleting: boolean
}

export default function RoleConfirmationModals({
    confirmAction,
    onCancel,
    onConfirmDelete,
    isDeleting
}: RoleConfirmationModalsProps) {
    const role = confirmAction.role

    if (!role) return null

    const cannotDelete = role.isSystem || (role._count?.users || 0) > 0
    const isSystemRole = role.isSystem
    const hasUsers = (role._count?.users || 0) > 0

    return (
        <>
            <Modal
                isOpen={confirmAction.type === 'delete'}
                onClose={onCancel}
                isDismissable={!isDeleting}
                isKeyboardDismissDisabled={isDeleting}
            >
                <ModalContent>
                    <ModalHeader className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            {cannotDelete ? (
                                <WarningCircleIcon size={24} className="text-warning" />
                            ) : (
                                <TrashIcon size={24} className="text-danger" />
                            )}
                            <h2 className="text-xl font-semibold">
                                {cannotDelete ? 'Cannot Delete Role' : 'Delete Role'}
                            </h2>
                        </div>
                    </ModalHeader>

                    <ModalBody>
                        {isSystemRole ? (
                            <div className="space-y-3">
                                <p className="text-default-700">
                                    <strong>{role.name}</strong> is a system role and cannot be deleted.
                                </p>
                                <p className="text-sm text-default-500">
                                    System roles are essential for the application to function properly.
                                </p>
                            </div>
                        ) : hasUsers ? (
                            <div className="space-y-3">
                                <p className="text-default-700">
                                    Cannot delete <strong>{role.name}</strong> because it is assigned to users.
                                </p>
                                <div className="flex items-center gap-2 p-3 bg-warning/10 rounded-lg">
                                    <UsersIcon size={16} className="text-warning" />
                                    <span className="text-sm text-warning-700">
                                        {role._count.users} user{role._count.users !== 1 ? 's' : ''} currently assigned
                                    </span>
                                </div>
                                <p className="text-sm text-default-500">
                                    Please reassign these users to other roles before deleting this role.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <p className="text-default-700">
                                    Are you sure you want to delete <strong>{role.name}</strong>?
                                </p>
                                <p className="text-sm text-default-500">
                                    This action cannot be undone. The role will be permanently removed from the system.
                                </p>
                                {role.description && (
                                    <div className="p-3 bg-default-100 rounded-lg">
                                        <p className="text-sm text-default-600">
                                            <strong>Description:</strong> {role.description}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </ModalBody>

                    <ModalFooter>
                        <Button
                            color="default"
                            variant="light"
                            onPress={onCancel}
                            isDisabled={isDeleting}
                        >
                            {cannotDelete ? 'Close' : 'Cancel'}
                        </Button>
                        {!cannotDelete && (
                            <Button
                                color="danger"
                                startContent={<TrashIcon size={16} />}
                                onPress={onConfirmDelete}
                                isLoading={isDeleting}
                            >
                                Delete Role
                            </Button>
                        )}
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    )
}
