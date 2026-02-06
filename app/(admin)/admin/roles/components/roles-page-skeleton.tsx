'use client'

import { Card, CardBody, CardHeader } from '@heroui/card'

import { Skeleton, SkeletonButton } from '@/components/ui/skeleton'

export function RolesPageSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-96" />
        </div>
        <SkeletonButton size="md" className="w-28" />
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader className="flex gap-3">
              {/* Icon */}
              <div className="p-2 rounded-lg bg-primary/10">
                <Skeleton className="w-6 h-6" />
              </div>
              <div className="flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  {/* Role name */}
                  <Skeleton className="h-6 w-24" />
                  {/* System badge (sometimes) */}
                  {index % 3 === 0 && (
                    <Skeleton className="h-5 w-12 rounded" />
                  )}
                </div>
                {/* Description */}
                <Skeleton className="h-4 w-full mt-1" />
              </div>
            </CardHeader>
            
            <CardBody className="pt-0">
              <div className="space-y-4">
                {/* User Count */}
                <div className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4" />
                  <Skeleton className="h-4 w-24" />
                </div>

                {/* Permissions Preview */}
                <div>
                  <Skeleton className="h-4 w-32 mb-2" />
                  <div className="flex flex-wrap gap-1 max-h-20">
                    {Array.from({ length: 4 + (index % 3) }).map((_, permIndex) => (
                      <Skeleton
                        key={permIndex}
                        className="h-6 w-16 rounded"
                      />
                    ))}
                    {/* "+X more" skeleton */}
                    {index % 2 === 0 && (
                      <Skeleton className="h-6 w-12 rounded" />
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <SkeletonButton size="sm" className="w-12" />
                  <SkeletonButton size="sm" className="w-16" />
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  )
}
