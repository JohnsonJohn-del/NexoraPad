'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { validatePassword } from '@/lib/validation/auth';
import {
  Building2,
  User,
  Mail,
  Phone,
  Shield,
  KeyRound,
  LogOut,
  CheckCircle2,
  ExternalLink,
  Save,
  Globe,
  Layers,
  Sparkles,
  Lock,
  Loader2,
  BadgeCheck,
  AlertTriangle,
  ShoppingBag,
  RefreshCw,
  Store,
  Plus,
  Trash2,
} from 'lucide-react';
import { ConnectShopifyModal } from '@/components/dashboard/modals/connect-shopify-modal';

export default function ProfilePage({
  onOpenMobileSidebar,
}: {
  onOpenMobileSidebar?: () => void;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingBiz, setSavingBiz] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  // Shopify Integration State
  const [shopifyIntegration, setShopifyIntegration] = useState<any>(null);
  const [syncedProductCount, setSyncedProductCount] = useState<number>(0);
  const [syncingShopify, setSyncingShopify] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [disconnectingShopify, setDisconnectingShopify] = useState(false);

  // User Profile State
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [planName, setPlanName] = useState('Growth');

  // Business Profile State
  const [brandName, setBrandName] = useState('');
  const [category, setCategory] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [idType, setIdType] = useState<'GSTIN' | 'PAN'>('GSTIN');
  const [idNumber, setIdNumber] = useState('');

  // Password Update State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push('/login');
        return;
      }

      setUserId(user.id);
      setEmail(user.email || '');
      setPlanName(user.user_metadata?.subscription_plan_name || 'Growth');

      // 1. Fetch User Profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        setFullName(profile.full_name || '');
        setRoleTitle(profile.role_title || 'Store Founder');
        setUserPhone(profile.phone || '');
      }

      // 2. Fetch Business Profile
      const { data: biz } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

        if (biz) {
        setBrandName(biz.brand_name || '');
        setCategory(biz.category || '');
        setBusinessType(biz.business_type || 'Direct-to-Consumer (D2C)');
        setStoreUrl(biz.store_url || '');
        setIdType(biz.id_type || 'GSTIN');
        setIdNumber(biz.id_number || '');
      }

      // 3. Fetch Active Store Integrations
      const { data: integ } = await supabase
        .from('store_integrations')
        .select('*')
        .eq('user_id', user.id)
        .eq('platform', 'shopify')
        .maybeSingle();

      setShopifyIntegration(integ || null);

      // 4. Fetch Synced Products Count
      const { count: prodCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setSyncedProductCount(prodCount || 0);
    } catch (err: any) {
      showToast('Error Loading Profile', 'error', err?.message || 'Failed to fetch account information.');
    } finally {
      setLoading(false);
    }
  }, [router, showToast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Handle Shopify Manual Sync
  const handleSyncShopify = async () => {
    try {
      setSyncingShopify(true);
      const res = await fetch('/api/integrations/shopify/sync', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Sync request failed.');
      }

      showToast(
        'Catalog Synchronized',
        'success',
        `Successfully synced ${data.syncedCount} products from ${data.shopDomain}.`
      );
      await loadProfile();
    } catch (err: any) {
      showToast('Sync Failed', 'error', err?.message || 'Failed to sync Shopify products.');
    } finally {
      setSyncingShopify(false);
    }
  };

  // Handle Shopify Disconnect
  const handleDisconnectShopify = async () => {
    try {
      setDisconnectingShopify(true);
      const res = await fetch('/api/integrations/shopify/connect', {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to disconnect store.');
      }
      showToast('Storefront Disconnected', 'info', 'Shopify integration was safely disconnected.');
      setShopifyIntegration(null);
      await loadProfile();
    } catch (err: any) {
      showToast('Disconnect Failed', 'error', err?.message || 'Failed to disconnect store.');
    } finally {
      setDisconnectingShopify(false);
    }
  };

  // Handle Save Business Information
  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      showToast('Validation Error', 'error', 'Brand Name cannot be empty.');
      return;
    }
    if (!idNumber.trim()) {
      showToast('Validation Error', 'error', 'Tax ID number is required.');
      return;
    }

    try {
      setSavingBiz(true);
      const supabase = createClient();

      const { data: existingBiz } = await supabase
        .from('business_profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      const payload = {
        brand_name: brandName.trim(),
        category: category.trim(),
        business_type: businessType.trim(),
        store_url: storeUrl.trim(),
        id_type: idType,
        id_number: idNumber.trim().toUpperCase(),
        updated_at: new Date().toISOString(),
      };

      if (existingBiz) {
        const { error } = await supabase
          .from('business_profiles')
          .update(payload)
          .eq('user_id', userId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('business_profiles')
          .insert({ user_id: userId, ...payload });
        if (error) throw error;
      }

      showToast('Business Profile Updated', 'success', 'Your brand details and tax credentials were saved.');
    } catch (err: any) {
      showToast('Save Failed', 'error', err?.message || 'Could not update business profile.');
    } finally {
      setSavingBiz(false);
    }
  };

  // Handle Save Personal Details
  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingUser(true);
      const supabase = createClient();

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          role_title: roleTitle.trim(),
          phone: userPhone.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;

      showToast('Personal Info Saved', 'success', 'Your operator details were updated.');
    } catch (err: any) {
      showToast('Save Failed', 'error', err?.message || 'Could not update profile details.');
    } finally {
      setSavingUser(false);
    }
  };

  // Handle Change Password
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      setPasswordError(validation.error || 'Password does not meet requirements.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    try {
      setSavingPassword(true);
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      showToast('Password Changed', 'success', 'Your password has been successfully updated.');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err?.message || 'Failed to update password.');
      showToast('Password Update Failed', 'error', err?.message);
    } finally {
      setSavingPassword(false);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      const supabase = createClient();
      await supabase.auth.signOut();
      showToast('Signed Out', 'info', 'You have been safely signed out.');
      router.push('/login');
    } catch (err: any) {
      showToast('Sign Out Failed', 'error', err?.message);
      setSigningOut(false);
    }
  };

  const categories = [
    'Fashion & Apparel',
    'Beauty & Personal Care',
    'Electronics & Gadgets',
    'Health & Wellness',
    'Food & Beverages',
    'Home & Kitchen',
    'Jewelry & Accessories',
    'Footwear',
    'Other D2C Retail',
  ];

  if (loading) {
    return (
      <div className="flex-1 flex flex-col">
        <DashboardHeader
          title="Profile & Settings"
          subtitle="Manage your brand identity, business credentials, security, and session"
          onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
        />
        <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto w-full animate-pulse">
          <div className="h-32 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-96 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]" />
            <div className="h-96 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <DashboardHeader
        title="Profile & Settings"
        subtitle="Manage your brand identity, business credentials, security, and session"
        onOpenMobileSidebar={onOpenMobileSidebar || (() => {})}
      />

      <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto w-full">
        {/* Profile Hero Overview Card */}
        <Card
          doubleBezel
          className="p-6 sm:p-7 relative overflow-hidden bg-gradient-to-r from-[var(--bg-surface)] to-[var(--primary-tint)]/20"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--primary)] text-white font-extrabold text-2xl flex items-center justify-center shadow-md shrink-0">
                {brandName ? brandName.charAt(0).toUpperCase() : fullName ? fullName.charAt(0).toUpperCase() : 'N'}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {brandName || 'My D2C Brand'}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--status-success-border)]">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>{planName} Merchant</span>
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {fullName ? `${fullName} • ` : ''}{email}
                </p>
                <div className="flex items-center gap-3 pt-1 text-[11px] text-[var(--text-muted)] font-mono">
                  <span>GSTIN/PAN: {idNumber || 'Not configured'}</span>
                  <span>•</span>
                  <span>Category: {category || 'Retail'}</span>
                </div>
              </div>
            </div>

            {storeUrl && (
              <a
                href={storeUrl.startsWith('http') ? storeUrl : `https://${storeUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] text-[var(--primary)] border border-[var(--border-subtle)] hover:border-[var(--primary)] shadow-xs transition-all self-start sm:self-auto min-h-[44px]"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Visit Storefront</span>
                <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
              </a>
            )}
          </div>
        </Card>

        {/* Two-Column Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Business Profile & Tax Credentials Form */}
          <Card className="p-6 space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Business & Tax Information
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Brand identity and Indian tax credentials for invoices.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveBusiness} className="space-y-4">
              <Input
                label="Brand / Store Name"
                placeholder="e.g. Aura Living"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label htmlFor="business-category-select" className="text-xs font-semibold text-[var(--text-secondary)]">
                  Business Category
                </label>
                <select
                  id="business-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] font-medium focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-ring)] outline-none transition-colors"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Storefront URL"
                placeholder="e.g. auraliving.com or aura.myshopify.com"
                value={storeUrl}
                onChange={(e) => setStoreUrl(e.target.value)}
              />

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="business-tax-type-select" className="text-xs font-semibold text-[var(--text-secondary)]">
                    Tax ID Type
                  </label>
                  <select
                    id="business-tax-type-select"
                    value={idType}
                    onChange={(e) => setIdType(e.target.value as 'GSTIN' | 'PAN')}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] font-medium focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-ring)] outline-none transition-colors"
                  >
                    <option value="GSTIN">GSTIN</option>
                    <option value="PAN">PAN</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <Input
                    label={`${idType} Number`}
                    placeholder={idType === 'GSTIN' ? '29ABCDE1234F1Z5' : 'ABCDE1234F'}
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                    className="font-mono"
                    required
                  />
                </div>
              </div>

              <Input
                label="Business Entity Structure"
                placeholder="e.g. Direct-to-Consumer (D2C) / Private Limited"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full"
                  isLoading={savingBiz}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Business Details
                </Button>
              </div>
            </form>
          </Card>

          {/* 2. Personal Operator Information Form */}
          <Card className="p-6 space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Personal & Operator Profile
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Founder contact information for workspace management.
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePersonal} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="e.g. John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />

              <Input
                label="Role / Title"
                placeholder="e.g. Founder & CEO, Operations Head"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
              />

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Account Email
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={email}
                    disabled
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs text-[var(--text-muted)] font-mono cursor-not-allowed"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[var(--status-success-text)] bg-[var(--status-success-bg)] px-2 py-0.5 rounded-full border border-[var(--status-success-border)]">
                    Verified
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Email is linked to your Supabase Auth session and cannot be edited directly here.
                </p>
              </div>

              <Input
                label="Contact Phone"
                placeholder="e.g. +91 98765 43210"
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full"
                  isLoading={savingUser}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  Save Personal Details
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Security & Authentication Card (Change Password + 2FA Teaser) */}
        <Card className="p-6 sm:p-7 space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Security & Authentication
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Update password credentials and review multi-factor authentication status.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Change Password Form */}
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Change Password
              </h4>

              <Input
                label="New Password"
                type="password"
                placeholder="Min 8 chars, letter & number"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError('');
                }}
                required
              />

              <Input
                label="Confirm New Password"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setPasswordError('');
                }}
                required
              />

              {passwordError && (
                <p className="text-xs text-[var(--status-error-text)] font-medium">
                  {passwordError}
                </p>
              )}

              <Button
                type="submit"
                variant="outline"
                size="md"
                className="w-full"
                isLoading={savingPassword}
                leftIcon={<Lock className="w-4 h-4" />}
              >
                Update Password
              </Button>
            </form>

            {/* 2FA Status & Security Architecture */}
            <div className="space-y-4 p-5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[var(--primary)]" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Two-Factor Authentication (2FA)
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border border-[var(--status-warning-border)]">
                    Coming Soon
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Hardware security keys (FIDO2 / WebAuthn) and TOTP authenticator app support (Google Authenticator, Authy) are currently being finalized for high-volume store deployments.
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                <span>Encrypted Supabase PostgreSQL Auth session active</span>
              </div>
            </div>
          </div>
        </Card>

        {/* 3. Connected E-Commerce Integrations Card */}
        <Card doubleBezel className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Storefront & Platform Integrations
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Centralized data ingestion layer connecting external store platforms to NexoraPad
                </p>
              </div>
            </div>

            {shopifyIntegration && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSyncShopify}
                isLoading={syncingShopify}
                leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${syncingShopify ? 'animate-spin' : ''}`} />}
                className="self-start sm:self-auto min-h-[40px]"
              >
                Sync Store Now
              </Button>
            )}
          </div>

          {shopifyIntegration ? (
            <div className="p-5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                    S
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        Shopify Store
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--primary)]/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
                        Connected & Active
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-secondary)] font-mono">
                      {shopifyIntegration.shop_domain}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <a
                    href={`https://admin.shopify.com/store/${shopifyIntegration.shop_domain.replace('.myshopify.com', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--primary)] shadow-xs transition-colors min-h-[44px]"
                  >
                    <Store className="w-3.5 h-3.5 text-[var(--primary)]" />
                    <span>Open Admin</span>
                    <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
                  </a>
                  <button
                    type="button"
                    onClick={handleDisconnectShopify}
                    disabled={disconnectingShopify}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--status-error-text)] hover:bg-[var(--status-error-bg)] border border-transparent hover:border-[var(--status-error-border)] transition-colors min-h-[44px] min-w-[44px] cursor-pointer"
                    title="Disconnect Shopify integration"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{disconnectingShopify ? 'Disconnecting...' : 'Disconnect'}</span>
                  </button>
                </div>
              </div>

              {/* Integration Metadata & Telemetry */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]/60">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Synced Products
                  </span>
                  <span className="text-base font-extrabold text-[var(--text-primary)] font-mono">
                    {syncedProductCount} SKUs
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]/60">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Active Scopes
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)] block truncate">
                    Orders, Inventory, Products, Analytics
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]/60">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] block">
                    Last Synced
                  </span>
                  <span className="text-xs font-mono text-[var(--text-secondary)] block">
                    {shopifyIntegration.last_synced_at
                      ? new Date(shopifyIntegration.last_synced_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary-tint)] text-[var(--primary)] flex items-center justify-center mx-auto border border-[var(--primary)]/20 shadow-xs">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  No Storefront Connected Yet
                </h4>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  Connect your Shopify store (or 1-click test store) to automatically ingest products, track orders, and compute real-time margins.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setIsConnectModalOpen(true)}
                className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold mx-auto"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Connect Shopify Store
              </Button>
            </div>
          )}
        </Card>

        {/* Session Management & Sign Out Zone */}
        <Card className="p-6 border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Active Session
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                You are currently signed in as <strong className="text-[var(--text-secondary)]">{email}</strong>.
              </p>
            </div>

            {!showSignOutConfirm ? (
              <Button
                variant="outline"
                size="md"
                onClick={() => setShowSignOutConfirm(true)}
                className="text-[var(--status-error-text)] border-[var(--border-subtle)] hover:bg-[var(--status-error-bg)] hover:border-[var(--status-error-border)] self-start sm:self-auto min-h-[44px]"
                leftIcon={<LogOut className="w-4 h-4" />}
              >
                Sign Out
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSignOutConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleSignOut}
                  isLoading={signingOut}
                  leftIcon={<LogOut className="w-3.5 h-3.5" />}
                >
                  Confirm Sign Out
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      <ConnectShopifyModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={async () => {
          await loadProfile();
        }}
      />
    </div>
  );
}
