'use client'

import type { DisplayOrder } from '@/lib/shared/types'

import { TokenChip } from './TokenChip'

interface DisplayOrderState extends DisplayOrder {
  completing?: boolean
}

interface DisplayBoardProps {
  tenantName: string
  preparingOrders: DisplayOrderState[]
  readyOrders: DisplayOrderState[]
}

export function DisplayBoard({ tenantName, preparingOrders, readyOrders }: DisplayBoardProps) {
  return (
    <div className="flex h-screen flex-col p-6">
      {/* Header */}
      <div className="mb-4 text-center">
        <h1 className="text-4xl font-bold tracking-wide text-white/90 uppercase">
          {tenantName}
        </h1>
      </div>

      {/* Two-column board — 60/40 split */}
      <div className="grid flex-1 grid-cols-[3fr_2fr] gap-5 overflow-hidden">
        {/* Preparing Column — wider */}
        <div className="flex flex-col rounded-3xl bg-white/[0.03] border border-white/[0.06] p-5">
          <div className="mb-5 text-center">
            <h2 className="text-3xl font-bold text-amber-400 uppercase tracking-wider">
              Preparing
              {preparingOrders.length > 0 && (
                <span className="ml-3 text-xl text-amber-400/60">({preparingOrders.length})</span>
              )}
            </h2>
            <div className="mt-2 h-1 rounded-full bg-amber-400/30" />
          </div>

          <div className="flex flex-1 flex-wrap content-start gap-4 overflow-auto">
            {preparingOrders.map((order) => (
              <TokenChip
                key={order.id}
                sessionSequence={order.sessionSequence}
                variant="preparing"
                estimatedPrepTime={order.estimatedPrepTime}
                createdAt={order.createdAt}
              />
            ))}

            {preparingOrders.length === 0 && (
              <div className="flex w-full flex-1 items-center justify-center">
                <p className="text-2xl text-white/15 font-medium">No orders preparing</p>
              </div>
            )}
          </div>
        </div>

        {/* Ready Column */}
        <div className="flex flex-col rounded-3xl bg-emerald-950/30 border border-emerald-500/10 p-5">
          <div className="mb-5 text-center">
            <h2 className="text-3xl font-bold text-emerald-400 uppercase tracking-wider">
              Ready
              {readyOrders.length > 0 && (
                <span className="ml-3 text-xl text-emerald-400/60">({readyOrders.length})</span>
              )}
            </h2>
            <div className="mt-2 h-1 rounded-full bg-emerald-400/30" />
          </div>

          <div className="flex flex-1 flex-wrap content-start gap-4 overflow-auto">
            {readyOrders.map((order) => (
              <TokenChip
                key={order.id}
                sessionSequence={order.sessionSequence}
                variant={order.completing ? 'completing' : 'ready'}
              />
            ))}

            {readyOrders.length === 0 && (
              <div className="flex w-full flex-1 items-center justify-center">
                <p className="text-2xl text-white/15 font-medium">No orders ready</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
