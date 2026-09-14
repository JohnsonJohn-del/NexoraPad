'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { validateStoreUrl } from '@/lib/validation/onboarding';
import { Building2, Globe, ArrowRight, ArrowLeft } from 'lucide-react';

export interface BusinessData {
  brandName: string;
  businessType: string;
  category: string;
  storeUrl: string;
}

export function StepBusiness({
  initialData,
  onNext,
  onBack,
  isLoading,
}: {
  initialData: Partial<BusinessData>;
  onNext: (data: BusinessData) => void;
  onBack: () => void;
  isLoading: boolean;
}) {
  const [brandName, setBrandName] = useState(initialData.brandName || '');
  const [businessType, setBusinessType] = useState(
    initialData.businessType || 'Private Limited (Pvt Ltd)'
  );
  const [category, setCategory] = useState(
    initialData.category || 'Fashion & Apparel'
  );
  const [storeUrl, setStoreUrl] = useState(initialData.storeUrl || '');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!brandName.trim()) {
      newErrors.brandName = 'Brand / Store name is required.';
    }

    if (storeUrl.trim()) {
      const urlValidation = validateStoreUrl(storeUrl);
      if (!urlValidation.isValid) {
        newErrors.storeUrl = urlValidation.error || 'Please enter a valid storefront URL.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onNext({
      brandName: brandName.trim(),
      businessType,
      category,
      storeUrl: storeUrl.trim(),
    });
  };

  const businessTypeOptions = [
    { value: 'Private Limited (Pvt Ltd)', label: 'Private Limited (Pvt Ltd)' },
    { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
    { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
    { value: 'Partnership Firm', label: 'Partnership Firm' },
    { value: 'Public Limited', label: 'Public Limited' },
  ];

  const categoryOptions = [
    { value: 'Fashion & Apparel', label: 'Fashion & Apparel' },
    { value: 'Beauty & Personal Care', label: 'Beauty & Personal Care' },
    { value: 'Health & Wellness / Nutraceuticals', label: 'Health & Wellness / Nutraceuticals' },
    { value: 'Consumer Electronics & Gadgets', label: 'Consumer Electronics & Gadgets' },
    { value: 'Home, Kitchen & Decor', label: 'Home, Kitchen & Decor' },
    { value: 'Food & Gourmet Beverages', label: 'Food & Gourmet Beverages' },
    { value: 'Footwear & Accessories', label: 'Footwear & Accessories' },
    { value: 'General D2C / Multi-category', label: 'General D2C / Multi-category' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Brand & Commerce Setup
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Configure your storefront profile to calibrate industry-specific ROAS and RTO benchmarks.
        </p>
      </div>

      <div className="space-y-4">
        <Input
          label="Brand / Store Name"
          type="text"
          placeholder="e.g. Apex Apparel Co."
          value={brandName}
          onChange={(e) => {
            setBrandName(e.target.value);
            if (errors.brandName) setErrors((prev) => ({ ...prev, brandName: '' }));
          }}
          error={errors.brandName}
          leftIcon={<Building2 className="w-4 h-4" />}
          requiredIndicator
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Business Structure"
            options={businessTypeOptions}
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            requiredIndicator
          />

          <Select
            label="Primary Product Category"
            options={categoryOptions}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            requiredIndicator
          />
        </div>

        <Input
          label="Primary Storefront / Website URL"
          type="text"
          placeholder="e.g. apexapparel.in or brand.myshopify.com"
          value={storeUrl}
          onChange={(e) => {
            setStoreUrl(e.target.value);
            if (errors.storeUrl) setErrors((prev) => ({ ...prev, storeUrl: '' }));
          }}
          error={errors.storeUrl}
          helperText="Optional — used to discover storefront API connectors in subsequent steps."
          leftIcon={<Globe className="w-4 h-4" />}
        />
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
          Continue to Tax Identity
        </Button>
      </div>
    </form>
  );
}
