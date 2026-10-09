'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { validateGSTIN, validatePAN } from '@/lib/validation/onboarding';
import { ShieldCheck, FileText, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IdentityData {
  idType: 'GSTIN' | 'PAN';
  idNumber: string;
}

export function StepIdentity({
  initialData,
  onNext,
  onBack,
  isLoading,
}: {
  initialData: Partial<IdentityData>;
  onNext: (data: IdentityData) => void;
  onBack: () => void;
  isLoading: boolean;
}) {
  const [idType, setIdType] = useState<'GSTIN' | 'PAN'>(initialData.idType || 'GSTIN');
  const [idNumber, setIdNumber] = useState(initialData.idNumber || '');
  const [error, setError] = useState<string | null>(null);

  const handleIdTypeChange = (newType: 'GSTIN' | 'PAN') => {
    setIdType(newType);
    setIdNumber('');
    setError(null);
  };

  const handleIdNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase().replace(/\s/g, '');
    setIdNumber(val);
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (idType === 'GSTIN') {
      const gstinVal = validateGSTIN(idNumber);
      if (!gstinVal.isValid) {
        setError(gstinVal.error || 'Invalid GSTIN structure.');
        return;
      }
      onNext({
        idType: 'GSTIN',
        idNumber: gstinVal.normalized || idNumber,
      });
    } else {
      const panVal = validatePAN(idNumber);
      if (!panVal.isValid) {
        setError(panVal.error || 'Invalid PAN structure.');
        return;
      }
      onNext({
        idType: 'PAN',
        idNumber: panVal.normalized || idNumber,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Business Tax & Legal Identity
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Provide your Indian tax identifier for automated net profit, tax breakdown, and invoicing.
        </p>
      </div>

      {/* Segmented Choice: GSTIN vs PAN */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Select Primary Identification Method <span className="text-[var(--status-error-text)]">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tax Identification Type">
          <button
            type="button"
            onClick={() => handleIdTypeChange('GSTIN')}
            className={cn(
              'flex flex-col p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
              idType === 'GSTIN'
                ? 'border-[var(--primary)] bg-[var(--primary-tint)] ring-2 ring-[var(--primary-ring)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)]'
            )}
            role="radio"
            aria-checked={idType === 'GSTIN'}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--text-primary)]">GSTIN</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                15 Chars
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Registered Goods & Services Tax Number for GST invoices & input tax credit.
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleIdTypeChange('PAN')}
            className={cn(
              'flex flex-col p-3.5 rounded-xl border text-left transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-[var(--primary-ring)] focus-visible:outline-none',
              idType === 'PAN'
                ? 'border-[var(--primary)] bg-[var(--primary-tint)] ring-2 ring-[var(--primary-ring)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)]'
            )}
            role="radio"
            aria-checked={idType === 'PAN'}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--text-primary)]">Business / Founder PAN</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                10 Chars
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Permanent Account Number for individual proprietors or pre-GST businesses.
            </p>
          </button>
        </div>
      </div>

      {/* Identifier Input */}
      <div className="space-y-1.5">
        <label htmlFor="tax-id-input" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {idType === 'GSTIN' ? 'Goods & Services Tax Identification Number (GSTIN)' : 'Permanent Account Number (PAN)'}{' '}
          <span className="text-[var(--status-error-text)]">*</span>
        </label>

        <div className="relative flex items-center">
          <input
            id="tax-id-input"
            type="text"
            value={idNumber}
            onChange={handleIdNumberChange}
            placeholder={idType === 'GSTIN' ? '27AAPFU0939F1ZV' : 'AAPFU0939F'}
            maxLength={idType === 'GSTIN' ? 15 : 10}
            aria-invalid={Boolean(error)}
            className={cn(
              'w-full h-11 px-3.5 text-sm font-mono tracking-wider uppercase bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-xl border transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-[var(--text-disabled)] placeholder:font-sans placeholder:tracking-normal',
              'focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] focus:border-[var(--primary)]',
              error ? 'border-[var(--status-error-text)]' : 'border-[var(--border-strong)]'
            )}
          />
          <div className="absolute right-3 pointer-events-none text-[var(--text-muted)]">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[var(--status-error-text)] flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Security notice */}
      <div className="p-3.5 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[var(--status-success-text)] shrink-0 mt-0.5" />
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Your tax identifier is encrypted at rest and never exposed in client logs or public APIs. It is strictly used for compliant Indian commerce analytics and reconciled invoicing.
        </p>
      </div>

      <div className="pt-2 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isLoading}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Back
        </Button>

        <Button
          type="submit"
          variant="primary"
          className="px-6 h-11 text-sm font-semibold"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Save & Review Profile
        </Button>
      </div>
    </form>
  );
}
