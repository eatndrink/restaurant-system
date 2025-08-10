'use client'

import { Card, CardBody, CardHeader } from '@heroui/card'
import { Skeleton, SkeletonAvatar, SkeletonButton } from '@/components/ui/skeleton'

export function UsersPageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-80" />
        </div>
        <SkeletonButton size="md" className="w-24" />
      </div>

      {/* Users Table Card */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead className="bg-default-50">
                <tr>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-12" />
                  </th>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-12" />
                  </th>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-16" />
                  </th>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-20" />
                  </th>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-14" />
                  </th>
                  <th className="text-left p-4 font-medium">
                    <Skeleton className="h-5 w-16" />
                  </th>
                </tr>
              </thead>
              
              {/* Table Body */}
              <tbody>
                {Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index} className="border-b border-divider">
                    {/* User Column */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <SkeletonAvatar size="sm" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-36" />
                        </div>
                      </div>
                    </td>
                    
                    {/* Role Column */}
                    <td className="p-4">
                      <div className="flex gap-1">
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </div>
                    </td>
                    
                    {/* Outlet Column */}
                    <td className="p-4">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    
                    {/* Last Login Column */}
                    <td className="p-4">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </td>
                    
                    {/* Status Column */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Skeleton className="w-2 h-2 rounded-full" />
                        <Skeleton className="h-4 w-14" />
                      </div>
                    </td>
                    
                    {/* Actions Column */}
                    <td className="p-4">
                      <div className="flex gap-2">
                        <SkeletonButton size="sm" className="w-14" />
                        <SkeletonButton size="sm" className="w-18" />
                        <SkeletonButton size="sm" className="w-16" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
