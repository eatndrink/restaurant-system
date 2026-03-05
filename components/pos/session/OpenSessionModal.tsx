"use client"

import { useEffect, useState } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Input } from "@heroui/input"

interface OpenSessionModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  isSubmitting?: boolean
  onConfirm: (openingCash: number) => Promise<void>
}

export function OpenSessionModal({ isOpen, onOpenChange, isSubmitting, onConfirm }: OpenSessionModalProps) {
  const [openingCashInput, setOpeningCashInput] = useState('0')

  useEffect(() => {
    if (isOpen) {
      setOpeningCashInput('0')
    }
  }, [isOpen])

  const openingCashValue = Number(openingCashInput)
  const isOpeningCashValid =
    openingCashInput.trim() !== '' &&
    !Number.isNaN(openingCashValue) &&
    openingCashValue >= 0

  const handleConfirm = async (onClose: () => void) => {
    if (!isOpeningCashValid) return

    try {
      await onConfirm(openingCashValue)
      onClose()
    } catch {
      // Error is handled by caller mutation handler.
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>Open Session</ModalHeader>
            <ModalBody className="gap-3">
              <p className="text-sm text-default-600">
                Enter cash already in the register before starting this session.
              </p>
              <Input
                label="Opening Cash (PKR)"
                type="number"
                min={0}
                step={0.01}
                value={openingCashInput}
                onValueChange={setOpeningCashInput}
                isInvalid={!isOpeningCashValid}
                errorMessage={!isOpeningCashValid ? 'Enter a non-negative amount' : undefined}
              />
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={() => handleConfirm(onClose)}
                isLoading={isSubmitting}
                isDisabled={!isOpeningCashValid}
              >
                Open Session
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
