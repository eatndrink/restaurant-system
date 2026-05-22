'use client'

import { useState, useEffect } from 'react'

import { formatTokenNumber } from '@/lib/shared/utils/display.utils'

interface TokenChipProps {
  sessionSequence: number
  variant: 'preparing' | 'ready' | 'completing'
  estimatedPrepTime?: number
  createdAt?: string
}

function useCountdown(estimatedPrepTime?: number, createdAt?: string) {
  const [remaining, setRemaining] = useState<number | null>(() => {
    if (!estimatedPrepTime || !createdAt) return null
    const elapsed = (Date.now() - new Date(createdAt).getTime()) / 60000
    return Math.max(0, Math.ceil(estimatedPrepTime - elapsed))
  })

  useEffect(() => {
    if (!estimatedPrepTime || !createdAt) return

    const update = () => {
      const elapsed = (Date.now() - new Date(createdAt).getTime()) / 60000
      setRemaining(Math.max(0, Math.ceil(estimatedPrepTime - elapsed)))
    }

    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [estimatedPrepTime, createdAt])

  return remaining
}

export function TokenChip({ sessionSequence, variant, estimatedPrepTime, createdAt }: TokenChipProps) {
  const token = formatTokenNumber(sessionSequence)
  const remaining = useCountdown(
    variant === 'preparing' ? estimatedPrepTime : undefined,
    variant === 'preparing' ? createdAt : undefined,
  )

  const baseClasses =
    'flex flex-col items-center justify-center rounded-2xl font-bold tabular-nums min-w-[180px] h-[120px] transition-all duration-300'

  const variantClasses = {
    preparing: 'bg-white/10 text-white/90',
    ready: 'bg-emerald-500 text-white animate-pulse-subtle shadow-lg shadow-emerald-500/30',
    completing: 'bg-emerald-500/50 text-white/50 animate-flash-fade',
  }

  return (
    <div className={`${baseClasses} ${variantClasses[variant]}`}>
      <span className="text-6xl leading-none">{token}</span>
      {variant === 'preparing' && remaining !== null && (
        <span className="text-sm text-amber-400/70 mt-1 font-semibold">
          {remaining > 0 ? `~${remaining} min` : 'Ready soon'}
        </span>
      )}
    </div>
  )
}
