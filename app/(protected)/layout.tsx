"use client"

import { POSHeader } from "@/components/pos/POSHeader"
import { AuthInitializer } from "@/components/auth/AuthInitializer"
import { useSocket } from "@/lib/client/hooks/socket"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useSocket()

  return (
    <AuthInitializer>
      <div className="min-h-screen bg-background">
        <POSHeader />
        <main className="container py-6">
          {children}
        </main>
      </div>
    </AuthInitializer>
  )
}
