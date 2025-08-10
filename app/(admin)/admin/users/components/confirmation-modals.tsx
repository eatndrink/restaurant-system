'use client'

import React from 'react'
import { Button } from '@heroui/button'
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal'
import type { User } from './columns'

interface ConfirmationModalsProps {
  confirmAction: {
    type: 'toggle' | 'delete' | null
    user: User | null
  }
  loadingUsers: {
    updating: Set<string>
    deleting: Set<string>
  }
  onCancel: () => void
  onConfirmToggle: () => void
  onConfirmDelete: () => void
}

export function ConfirmationModals({
  confirmAction,
  loadingUsers,
  onCancel,
  onConfirmToggle,
  onConfirmDelete,
}: ConfirmationModalsProps) {
  const isToggleLoading = confirmAction.user ? loadingUsers.updating.has(confirmAction.user.id) : false
  const isDeleteLoading = confirmAction.user ? loadingUsers.deleting.has(confirmAction.user.id) : false

  return (
    <>
      {/* Toggle Status Confirmation Modal */}
      <Modal
        isOpen={confirmAction.type === 'toggle'}
        onClose={onCancel}
        size="sm"
      >
        <ModalContent>
          <ModalHeader>
            {confirmAction.user?.isActive ? 'Disable User' : 'Enable User'}
          </ModalHeader>
          <ModalBody>
            <p>
              Are you sure you want to {confirmAction.user?.isActive ? 'disable' : 'enable'}{' '}
              <strong>{confirmAction.user?.name}</strong>?
            </p>
            {confirmAction.user?.isActive && (
              <p className="text-warning text-sm mt-2">
                This user will no longer be able to access the system.
              </p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              variant="light"
              onPress={onCancel}
              isDisabled={isToggleLoading}
            >
              Cancel
            </Button>
            <Button
              color={confirmAction.user?.isActive ? 'warning' : 'success'}
              onPress={onConfirmToggle}
              isLoading={isToggleLoading}
              spinner={
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              }
            >
              {confirmAction.user?.isActive ? 'Disable' : 'Enable'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={confirmAction.type === 'delete'}
        onClose={onCancel}
        size="sm"
      >
        <ModalContent>
          <ModalHeader className="text-danger">
            Delete User
          </ModalHeader>
          <ModalBody>
            <p>
              Are you sure you want to permanently delete{' '}
              <strong>{confirmAction.user?.name}</strong>?
            </p>
            <p className="text-danger text-sm mt-2">
              This action cannot be undone. All user data will be permanently removed.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="light"
              onPress={onCancel}
              isDisabled={isDeleteLoading}
            >
              Cancel
            </Button>
            <Button
              color="danger"
              onPress={onConfirmDelete}
              isLoading={isDeleteLoading}
              spinner={
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              }
            >
              Delete User
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}
