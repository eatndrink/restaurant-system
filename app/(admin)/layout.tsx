'use client'

import { AdminLayout } from '@/components/admin/AdminLayout'
import { AuthInitializer } from '@/components/auth/AuthInitializer'

export default function AdminRouteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthInitializer>
      <AdminLayout>
        {children}
      </AdminLayout>
    </AuthInitializer>
  )
}
