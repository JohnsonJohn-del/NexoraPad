import React from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        'shimmer-effect rounded-lg bg-[var(--border-subtle)]/60',
        className
      )}
      {...props}
    />
  );
}

/** Content-shaped Metric Card Skeleton matching Live Dashboard dimensions */
export function MetricCardSkeleton() {
  return (
    <div
      data-slot="skeleton-metric"
      className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-3"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-3.5 w-44" />
    </div>
  );
}

/** Content-shaped Form Field Skeleton */
export function FormFieldSkeleton() {
  return (
    <div className="space-y-1.5 w-full">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-11 w-full rounded-xl" />
    </div>
  );
}

/** Content-shaped Table Row Skeleton */
export function TableRowSkeleton() {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--border-subtle)] gap-4">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
  );
}
