"use client"

import type { BusinessSessionSummary } from "@/lib/shared/types"

import { useMemo } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { Spinner } from "@heroui/spinner"

import { useCashBook } from "@/lib/client/queries/expense.query"

interface CloseSessionModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  currentSession: BusinessSessionSummary | null
  isSubmitting?: boolean
  onConfirm: () => Promise<void>
}

function getLocalDateStr() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function CloseSessionModal({
  isOpen,
  onOpenChange,
  currentSession,
  isSubmitting,
  onConfirm,
}: CloseSessionModalProps) {
  const closeSnapshotEnabled = isOpen && Boolean(currentSession)
  const { data: closeSnapshot, isLoading: isCloseSnapshotLoading, isError: isCloseSnapshotError } = useCashBook(
    getLocalDateStr(),
    currentSession?.id,
    closeSnapshotEnabled
  )

  const closeSnapshotValues = useMemo(() => {
    const openingCash = currentSession?.openingCash ?? closeSnapshot?.summary.openingCash ?? 0
    const cashInHand = closeSnapshot?.summary.cashInHand ?? 0
    const netProfitLoss = closeSnapshot?.summary.netProfitLoss ?? 0

    return {
      openingCash,
      cashInHand,
      netProfitLoss,
    }
  }, [currentSession?.openingCash, closeSnapshot?.summary.cashInHand, closeSnapshot?.summary.netProfitLoss, closeSnapshot?.summary.openingCash])

  const formatCurrency = (amount: number) => `₨ ${amount.toLocaleString('en-PK')}`

  const handleConfirm = async (onClose: () => void) => {
    try {
      await onConfirm()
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
            <ModalHeader>Close Session</ModalHeader>
            <ModalBody className="gap-3">
              <p className="text-sm text-default-600">
                This will close the active session. Please confirm before proceeding.
              </p>
              <Divider />
              {isCloseSnapshotLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Spinner size="sm" variant="wave" />
                  <span className="text-sm text-default-500">Loading snapshot...</span>
                </div>
              ) : isCloseSnapshotError ? (
                <p className="text-sm text-danger">Unable to load session snapshot right now.</p>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-default-500">Opened At</span>
                    <span className="font-medium">
                      {currentSession
                        ? new Date(currentSession.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-default-500">Opening Cash</span>
                    <span className="font-semibold">{formatCurrency(closeSnapshotValues.openingCash)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-default-500">Current Cash In Hand</span>
                    <span className={`font-semibold ${closeSnapshotValues.cashInHand >= 0 ? 'text-primary' : 'text-danger'}`}>
                      {formatCurrency(closeSnapshotValues.cashInHand)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-default-500">Net P&L</span>
                    <span className={`font-semibold ${closeSnapshotValues.netProfitLoss >= 0 ? 'text-success' : 'text-danger'}`}>
                      {formatCurrency(closeSnapshotValues.netProfitLoss)}
                    </span>
                  </div>
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="danger"
                onPress={() => handleConfirm(onClose)}
                isLoading={isSubmitting}
              >
                Confirm Close
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
