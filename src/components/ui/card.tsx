'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'raised' | 'floating';
}

export function Card({
  className,
  elevation = 'raised',
  children,
  ...props
}: CardProps) {
  const elevationStyles = {
    flat: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
    raised: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]',
    floating: 'bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)]',
  };

  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] p-6 md:p-8 transition-colors transition-shadow',
        elevationStyles[elevation],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
