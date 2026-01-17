"use client"

import { POSHeader } from "@/components/pos/POSHeader"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <POSHeader />
      <main className="container py-6">
        {children}
      </main>
    </div>
  )
}
