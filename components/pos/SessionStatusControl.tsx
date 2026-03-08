"use client"

import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Spinner } from "@heroui/spinner"
import { useDisclosure } from "@heroui/use-disclosure"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useCloseSession, useCurrentSession, useOpenSession } from "@/lib/client/queries/session.query"
import { CloseSessionModal } from "@/components/pos/session/CloseSessionModal"
import { OpenSessionModal } from "@/components/pos/session/OpenSessionModal"

export function SessionStatusControl() {
  const { hasPermission, hasAnyPermission } = usePermissions()
  const canControlSession = hasPermission("ingredients.update")
  const canViewSession = hasAnyPermission(["ingredients.read", "orders.read", "expenses.read"])

  const {
    data: currentSession,
    isLoading,
    isError,
  } = useCurrentSession(canViewSession)

  const openSessionMutation = useOpenSession()
  const closeSessionMutation = useCloseSession()
  const openDisclosure = useDisclosure()
  const closeDisclosure = useDisclosure()

  const handleOpenConfirm = async (openingCash: number) => {
    await openSessionMutation.mutateAsync({ openingCash })
  }

  const handleCloseConfirm = async () => {
    await closeSessionMutation.mutateAsync()
  }

  if (!canViewSession) {
    return null
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Spinner size="sm" variant="wave" />
        <span className="text-xs text-default-500 hidden lg:inline">Session status...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <Chip size="sm" variant="flat" color="default">
        Session unavailable
      </Chip>
    )
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {currentSession ? (
          <>
            <Chip size="sm" variant="flat" color="success">
              Session Open
            </Chip>
            <span className="text-xs text-default-500 hidden xl:inline">
              Opened {new Date(currentSession.openedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            {canControlSession && (
              <Button
                size="sm"
                color="danger"
                variant="flat"
                radius="lg"
                onPress={closeDisclosure.onOpen}
                isLoading={closeSessionMutation.isPending}
              >
                Close
              </Button>
            )}
          </>
        ) : (
          <>
            <Chip size="sm" variant="flat" color="default">
              Session Closed
            </Chip>
            {canControlSession && (
              <Button
                size="sm"
                color="primary"
                variant="flat"
                radius="lg"
                onPress={openDisclosure.onOpen}
                isLoading={openSessionMutation.isPending}
              >
                Open
              </Button>
            )}
          </>
        )}
      </div>

      <OpenSessionModal
        isOpen={openDisclosure.isOpen}
        onOpenChange={openDisclosure.onOpenChange}
        isSubmitting={openSessionMutation.isPending}
        onConfirm={handleOpenConfirm}
      />

      <CloseSessionModal
        isOpen={closeDisclosure.isOpen}
        onOpenChange={closeDisclosure.onOpenChange}
        currentSession={currentSession ?? null}
        isSubmitting={closeSessionMutation.isPending}
        onConfirm={handleCloseConfirm}
      />
    </>
  )
}
