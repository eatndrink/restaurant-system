'use client'

import React from 'react'
import { Card, CardBody } from '@heroui/card'

import { Skeleton } from '@/components/ui/skeleton'

export default function UserTableSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header Controls Skeleton */}
      <div className="flex justify-between items-center">
        <div className="flex gap-3">
          <Skeleton className="h-10 w-[300px] rounded-lg" />
          <Skeleton className="h-10 w-[120px] rounded-lg" />
        </div>
        <Skeleton className="h-10 w-[140px] rounded-lg" />
      </div>

      {/* Table Skeleton */}
      <Card>
        <CardBody className="p-0">
          {/* Table Header */}
          <div className="flex items-center p-4 border-b border-divider">
            <div className="flex-1 grid grid-cols-6 gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>

          {/* Table Rows */}
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="flex items-center p-4 border-b border-divider last:border-b-0">
              <div className="flex-1 grid grid-cols-6 gap-4 items-center">
                {/* User column */}
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>

                {/* Role column */}
                <div className="flex gap-1">
                  <Skeleton className="h-6 w-16 rounded" />
                </div>

                {/* Outlet column */}
                <Skeleton className="h-4 w-20" />

                {/* Last Login column */}
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>

                {/* Status column */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-4 w-12" />
                </div>

                {/* Actions column */}
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-16 rounded" />
                  <Skeleton className="h-8 w-16 rounded" />
                  <Skeleton className="h-8 w-16 rounded" />
                </div>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      {/* Pagination Skeleton */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
      </div>
    </div>
  )
}
