"use client"

import { Button } from "@heroui/button"
import { Chip } from "@heroui/chip"
import { Spinner } from "@heroui/spinner"

import { usePermissions } from "@/lib/client/hooks/usePermissions"
import { useCloseSession, useCurrentSession, useOpenSession } from "@/lib/client/queries/session.query"

export function SessionStatusControl() {
  const { hasPermission } = usePermissions()
  const canControlSession = hasPermission("ingredients.update")

  const {
    data: currentSession,
    isLoading,
    isError,
  } = useCurrentSession()

  const openSessionMutation = useOpenSession()
  const closeSessionMutation = useCloseSession()

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Spinner size="sm" />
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
              onPress={() => closeSessionMutation.mutate()}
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
              onPress={() => openSessionMutation.mutate()}
              isLoading={openSessionMutation.isPending}
            >
              Open
            </Button>
          )}
        </>
      )}
    </div>
  )
}
