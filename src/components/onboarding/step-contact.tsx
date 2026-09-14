'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { validateIndianMobile } from '@/lib/validation/onboarding';
import { User, Phone, ArrowRight, Shield } from 'lucide-react';

export interface ContactData {
  fullName: string;
  phone: string;
  roleTitle: string;
}

export function StepContact({
  initialData,
  onNext,
  isLoading,
}: {
  initialData: Partial<ContactData>;
  onNext: (data: ContactData) => void;
  isLoading: boolean;
}) {
  const [fullName, setFullName] = useState(initialData.fullName || '');
  const [phone, setPhone] = useState(initialData.phone || '');
  const [roleTitle, setRoleTitle] = useState(initialData.roleTitle || 'Founder / CEO');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPhone(val);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    const phoneValidation = validateIndianMobile(phone);
    if (!phoneValidation.isValid) {
      newErrors.phone = phoneValidation.error || 'Please enter a valid 10-digit Indian mobile number.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onNext({
      fullName: fullName.trim(),
      phone: phoneValidation.normalized || phone.trim(),
      roleTitle,
    });
  };

  const roleOptions = [
    { value: 'Founder / CEO', label: 'Founder / CEO' },
    { value: 'E-commerce Operator / COO', label: 'E-commerce Operator / COO' },
    { value: 'Performance Marketer / CMO', label: 'Performance Marketer / CMO' },
    { value: 'Logistics & Supply Chain Lead', label: 'Logistics & Supply Chain Lead' },
    { value: 'Finance & Accounts Controller', label: 'Finance & Accounts Controller' },
    { value: 'Other', label: 'Other' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Merchant Contact & Leadership
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Establish your primary account identity for operational oversight and critical alerts.
        </p>
      </div>

      <div className="space-y-4">
        <Input
          label="Full Legal Name"
          type="text"
          placeholder="e.g. George Kennedy"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
          }}
          error={errors.fullName}
          leftIcon={<User className="w-4 h-4" />}
          requiredIndicator
        />

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Indian Mobile Number <span className="text-[var(--status-error-text)]">*</span>
            </label>
          </div>
          <div className="relative flex items-center">
            <div className="absolute left-3 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] pointer-events-none border-r border-[var(--border-subtle)] pr-2">
              <Phone className="w-3.5 h-3.5" />
              <span>+91</span>
            </div>
            <input
              type="tel"
              placeholder="98765 43210"
              maxLength={14}
              value={phone}
              onChange={handlePhoneChange}
              className={`w-full h-10 pl-16 pr-3.5 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[var(--radius-md)] border transition-all placeholder:text-[var(--text-disabled)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] focus:border-[var(--primary)] ${
                errors.phone ? 'border-[var(--status-error-text)]' : 'border-[var(--border-strong)]'
              }`}
            />
          </div>
          {errors.phone ? (
            <p className="text-xs text-[var(--status-error-text)] font-medium mt-1">
              {errors.phone}
            </p>
          ) : (
            <p className="text-[11px] text-[var(--text-muted)] mt-1 flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-600 shrink-0" />
              <span>Used strictly for urgent WhatsApp/SMS delivery stockout and RTO surge alerts.</span>
            </p>
          )}
        </div>

        <Select
          label="Operational Role in Brand"
          options={roleOptions}
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          requiredIndicator
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          className="w-full sm:w-auto px-6 h-11 text-sm font-semibold"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Continue to Brand Setup
        </Button>
      </div>
    </form>
  );
}
