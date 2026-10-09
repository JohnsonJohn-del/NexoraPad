'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'raised' | 'floating';
  doubleBezel?: boolean;
  interactive?: boolean;
}

export function Card({
  className,
  elevation = 'raised',
  doubleBezel = false,
  interactive = false,
  children,
  ...props
}: CardProps) {
  const elevationStyles = {
    flat: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
    raised: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]',
    floating: 'bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)]',
  };

  const interactiveStyles = interactive
    ? 'cursor-pointer hover-lift hover:border-[var(--primary)] hover:shadow-[var(--shadow-card-hover)]'
    : '';

  if (doubleBezel) {
    return (
      <div
        data-slot="card"
        className={cn('double-bezel', interactive && 'cursor-pointer hover-lift', className)}
        {...props}
      >
        <div className={cn('double-bezel-inner p-6 md:p-8', interactiveStyles)}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="card"
      className={cn(
        'rounded-2xl p-6 md:p-8 transition-[color,background-color,border-color,box-shadow] duration-150',
        elevationStyles[elevation],
        interactiveStyles,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
