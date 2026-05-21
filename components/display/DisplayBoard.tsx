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
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold tracking-wide text-white/90 uppercase">
          {tenantName}
        </h1>
      </div>

      {/* Two-column board */}
      <div className="grid flex-1 grid-cols-2 gap-6 overflow-hidden">
        {/* Preparing Column */}
        <div className="flex flex-col rounded-3xl bg-white/5 p-6">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-amber-400 uppercase tracking-wider">
              Preparing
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
                <p className="text-xl text-white/20">No orders preparing</p>
              </div>
            )}
          </div>
        </div>

        {/* Ready Column */}
        <div className="flex flex-col rounded-3xl bg-emerald-950/30 p-6">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-emerald-400 uppercase tracking-wider">
              Ready for Pickup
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
                <p className="text-xl text-white/20">No orders ready</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
