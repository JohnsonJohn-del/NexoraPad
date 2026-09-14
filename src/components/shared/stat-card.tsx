import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  period?: string;
  subtitle?: string;
  className?: string;
}

export function StatCard({ title, value, change, period = 'vs last 30 days', subtitle, className }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        </div>
        {change !== undefined ? (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-semibold',
                isPositive ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {Math.abs(change)}%
            </span>
            <span className="text-slate-500">{period}</span>
          </div>
        ) : subtitle ? (
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
