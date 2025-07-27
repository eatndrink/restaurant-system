import { Skeleton } from "@heroui/skeleton";
import { Card, CardBody, CardHeader } from "@heroui/card";

interface LoadingSkeletonProps {
  lines?: number;
  className?: string;
}

export function LoadingSkeleton({ lines = 3, className }: LoadingSkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className="h-4 rounded-lg" />
      ))}
    </div>
  );
}

interface CardSkeletonProps {
  showHeader?: boolean;
  bodyLines?: number;
  className?: string;
}

export function CardSkeleton({ 
  showHeader = true, 
  bodyLines = 4, 
  className 
}: CardSkeletonProps) {
  return (
    <Card className={className} radius="lg">
      {showHeader && (
                <CardHeader>
          <Skeleton className="h-6 w-2/3 rounded-lg" />
        </CardHeader>
      )}
      <CardBody>
        <LoadingSkeleton lines={bodyLines} />
      </CardBody>
    </Card>
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({ 
  rows = 5, 
  columns = 4, 
  className 
}: TableSkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header skeleton */}
      <div className="flex gap-4">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={`header-${index}`} className="h-6 flex-1 rounded-lg" />
        ))}
      </div>
      
      {/* Rows skeleton */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex gap-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={`cell-${rowIndex}-${colIndex}`} className="h-8 flex-1 rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  );
}
