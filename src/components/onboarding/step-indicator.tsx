'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Step {
  id: number;
  title: string;
  description: string;
}

export function StepIndicator({
  steps,
  currentStep,
}: {
  steps: Step[];
  currentStep: number;
}) {
  return (
    <nav aria-label="Onboarding Progress" className="w-full mb-8">
      <ol className="flex items-center justify-between w-full relative">
        {/* Continuous background progress line */}
        <div className="absolute top-4 left-6 right-6 h-0.5 bg-[var(--border-subtle)] -z-0" />
        
        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <li
              key={step.id}
              className="flex flex-col items-center relative z-10 group"
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs transition-all duration-300',
                  isCompleted
                    ? 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-2 border-[var(--status-success-border)]'
                    : isCurrent
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] ring-4 ring-[var(--primary-ring)] shadow-sm'
                    : 'bg-[var(--bg-surface)] text-[var(--text-disabled)] border-2 border-[var(--border-strong)]'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : step.id}
              </div>

              <div className="mt-2 text-center hidden sm:block">
                <p
                  className={cn(
                    'text-xs font-semibold tracking-tight transition-colors',
                    isCurrent
                      ? 'text-[var(--text-primary)]'
                      : isCompleted
                      ? 'text-[var(--text-secondary)]'
                      : 'text-[var(--text-disabled)]'
                  )}
                >
                  {step.title}
                </p>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
