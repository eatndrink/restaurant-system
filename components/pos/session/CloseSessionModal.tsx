"use client"

import type { BusinessSessionSummary } from "@/lib/shared/types"

import Link from "next/link"
import { useMemo } from "react"
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal"
import { Button } from "@heroui/button"
import { Divider } from "@heroui/divider"
import { Spinner } from "@heroui/spinner"
import { Alert } from "@heroui/alert"
import { Chip } from "@heroui/chip"

import { useCashBook } from "@/lib/client/queries/expense.query"
import { useSessionClosePreview } from "@/lib/client/queries/session.query"
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/shared/constants/order.constants"
import { ROUTES } from "@/lib/shared/constants/routes"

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
  const closePreviewEnabled = isOpen && Boolean(currentSession)
  const { data: closeSnapshot, isLoading: isCloseSnapshotLoading, isError: isCloseSnapshotError } = useCashBook(
    getLocalDateStr(),
    currentSession?.id,
    closeSnapshotEnabled
  )
  const {
    data: closePreview,
    isLoading: isClosePreviewLoading,
    isError: isClosePreviewError,
  } = useSessionClosePreview(closePreviewEnabled)

  const closeSnapshotValues = useMemo(() => {
    const openingCash = currentSession?.openingCash ?? closeSnapshot?.summary.openingCash ?? 0
    const cashIn = closeSnapshot?.summary.cashIn ?? 0
    const cashOut = closeSnapshot?.summary.cashOut ?? 0
    const cashInHand = closeSnapshot?.summary.cashInHand ?? 0

    return {
      openingCash,
      cashIn,
      cashOut,
      cashInHand,
    }
  }, [currentSession?.openingCash, closeSnapshot?.summary.cashIn, closeSnapshot?.summary.cashInHand, closeSnapshot?.summary.cashOut, closeSnapshot?.summary.openingCash])

  const formatCurrency = (amount: number) => `₨ ${amount.toLocaleString('en-PK')}`
  const canCloseSession = Boolean(closePreview?.canClose)
  const hasBlockingItems = Boolean(closePreview && !closePreview.canClose)
  const isValidationLoading = isClosePreviewLoading
  const isValidationError = isClosePreviewError

  const handleConfirm = async (onClose: () => void) => {
    try {
      await onConfirm()
      onClose()
    } catch {
      // Error is handled by caller mutation handler.
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="4xl"
      scrollBehavior="inside"
      classNames={{
        base: "mx-2 max-h-[90vh] sm:mx-4",
        body: "gap-4 overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6",
        header: "px-5 pt-5 pb-2 sm:px-6 sm:pt-6",
        footer: "px-5 py-4 sm:px-6",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>Close Session</ModalHeader>
            <ModalBody>
              <p className="text-sm text-default-600">
                This will close the active session. Please confirm before proceeding.
              </p>

              {isClosePreviewLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Spinner size="sm" variant="wave" />
                  <span className="text-sm text-default-500">Checking session blockers...</span>
                </div>
              ) : isClosePreviewError ? (
                <Alert
                  className="w-full"
                  color="danger"
                  radius="lg"
                  title="Unable to validate session"
                  description="Close is disabled until the session safety check can be completed."
                />
              ) : hasBlockingItems ? (
                <div className="w-full space-y-4">
                  <Alert
                    className="w-full"
                    color="danger"
                    radius="lg"
                    title="Session cannot be closed yet"
                    description="Resolve active orders and clear occupied tables before closing."
                  />

                  <div className="flex flex-wrap gap-2">
                    <Chip color="warning" variant="flat">
                      {closePreview?.currentSessionOrderCount ?? 0} current-session orders
                    </Chip>
                    <Chip color="primary" variant="flat">
                      {closePreview?.occupiedTableCount ?? 0} occupied tables
                    </Chip>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      as={Link}
                      href={ROUTES.POS.ORDERS}
                      color="primary"
                      variant="flat"
                    >
                      Go to Orders
                    </Button>
                    <Button
                      as={Link}
                      href={ROUTES.POS.TABLES}
                      variant="flat"
                    >
                      Go to Tables
                    </Button>
                  </div>

                  {closePreview && closePreview.blockingOrders.length > 0 && (
                    <div className="w-full space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Blocking Orders</p>
                      <div className="space-y-2">
                        {closePreview.blockingOrders.map((order) => (
                          <div key={order.id} className="w-full rounded-xl border border-danger-200 bg-danger-50/40 px-3 py-3 sm:px-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="break-words font-medium">{order.orderNumber}</span>
                                  <Chip size="sm" variant="flat" color={ORDER_STATUS_COLORS[order.status]}>
                                    {ORDER_STATUS_LABELS[order.status]}
                                  </Chip>
                                  <Chip size="sm" variant="flat" color={order.paymentStatus === 'PAID' ? 'success' : order.paymentStatus === 'PARTIAL' ? 'warning' : 'danger'}>
                                    {order.paymentStatus}
                                  </Chip>
                                </div>
                                <p className="text-xs text-default-500">
                                  {order.tableNumber ? `Table ${order.tableNumber}` : 'No table assigned'}
                                  {order.businessDate ? ` • Business date ${order.businessDate}` : ''}
                                </p>
                              </div>
                              <span className="shrink-0 font-semibold">{formatCurrency(order.total)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {closePreview && closePreview.blockingTables.length > 0 && (
                    <div className="w-full space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Occupied Tables</p>
                      <div className="space-y-2">
                        {closePreview.blockingTables.map((table) => (
                          <div key={table.id} className="flex flex-col gap-3 rounded-xl border border-default-200 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium">Table {table.number}</p>
                              <p className="text-xs text-default-500">
                                {table.currentOrderNumber ? `Linked to ${table.currentOrderNumber}` : 'Marked occupied without an active order link'}
                              </p>
                            </div>
                            <Chip size="sm" variant="flat" color={table.status === 'OCCUPIED' ? 'warning' : 'default'}>
                              {table.status}
                            </Chip>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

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
                    <span className="text-default-500">Cash Sales</span>
                    <span className="font-semibold text-success">{formatCurrency(closeSnapshotValues.cashIn)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-default-500">Cash Expenses</span>
                    <span className="font-semibold text-danger">{formatCurrency(closeSnapshotValues.cashOut)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-default-500">Current Cash In Hand</span>
                    <span className={`font-semibold ${closeSnapshotValues.cashInHand >= 0 ? 'text-primary' : 'text-danger'}`}>
                      {formatCurrency(closeSnapshotValues.cashInHand)}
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
                isDisabled={!canCloseSession || isValidationLoading || isValidationError}
              >
                {canCloseSession ? 'Confirm Close' : 'Resolve blockers first'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
