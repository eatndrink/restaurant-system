'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Spinner } from '@heroui/spinner'
import { SpeakerHighIcon } from '@phosphor-icons/react'

import { DisplayBoard } from '@/components/display/DisplayBoard'
import { useDisplayAuthStore } from '@/lib/client/stores/display-auth.store'
import { useDisplayOrders } from '@/lib/client/queries/display.query'
import { useDisplaySocket } from '@/lib/client/hooks/display/useDisplaySocket'
import { initAudio } from '@/lib/client/utils/display-sound'
import { ROUTES } from '@/lib/shared/constants/routes'

export default function DisplayBoardPage() {
  const router = useRouter()
  const { isAuthenticated, tenantName, displayToken } = useDisplayAuthStore()
  const [hydrated, setHydrated] = useState(false)
  const [audioReady, setAudioReady] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(ROUTES.DISPLAY.LOGIN)
    }
  }, [hydrated, isAuthenticated, router])

  const handleActivateAudio = useCallback(() => {
    initAudio()
    setAudioReady(true)
  }, [])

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

  if (!audioReady) {
    return (
      <div
        className="flex h-screen cursor-pointer flex-col items-center justify-center gap-6"
        onClick={handleActivateAudio}
        onTouchStart={handleActivateAudio}
      >
        <div className="rounded-full bg-white/10 p-8">
          <SpeakerHighIcon size={64} weight="duotone" className="text-white/80" />
        </div>
        <h2 className="text-3xl font-bold text-white/90">Tap to Start Display</h2>
        <p className="text-lg text-white/50">Enables sound notifications</p>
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
