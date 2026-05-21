'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Spinner } from '@heroui/spinner'

import { DisplayBoard } from '@/components/display/DisplayBoard'
import { useDisplayAuthStore } from '@/lib/client/stores/display-auth.store'
import { useDisplayOrders } from '@/lib/client/queries/display.query'
import { useDisplaySocket } from '@/lib/client/hooks/display/useDisplaySocket'
import { ROUTES } from '@/lib/shared/constants/routes'

export default function DisplayBoardPage() {
  const router = useRouter()
  const { isAuthenticated, tenantName, displayToken } = useDisplayAuthStore()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(ROUTES.DISPLAY.LOGIN)
    }
  }, [hydrated, isAuthenticated, router])

  const { data, isLoading } = useDisplayOrders(hydrated && isAuthenticated && !!displayToken)
  const { preparingOrders, readyOrders } = useDisplaySocket(data?.orders ?? [])

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" variant="wave" color="white" />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" variant="wave" color="white" label="Loading display..." />
      </div>
    )
  }

  return (
    <DisplayBoard
      tenantName={data?.tenantName ?? tenantName ?? 'Display Board'}
      preparingOrders={preparingOrders}
      readyOrders={readyOrders}
    />
  )
}
