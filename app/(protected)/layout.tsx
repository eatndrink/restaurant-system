"use client"

import { POSHeader } from "@/components/pos/POSHeader"
import { useSocket } from "@/lib/client/hooks/socket"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useSocket()

  return (
    <div className="min-h-screen bg-background">
      <POSHeader />
      <main className="container py-6">
        {children}
      </main>
    </div>
  )
}
