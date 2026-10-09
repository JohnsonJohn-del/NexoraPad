'use client';

import React, { useEffect, useState, useTransition, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  getPlanById,
  SUBSCRIPTION_PLANS,
  calculateBillingBreakdown,
  formatINR,
  SubscriptionPlan,
} from '@/lib/subscription/plans';
import {
  processPayment,
  PaymentErrorReason,
  PaymentErrorInfo,
  PAYMENT_ERROR_CATALOG,
} from '@/lib/payment/payment-simulation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  QrCode,
  CreditCard,
  Building,
  ShieldCheck,
  Loader2,
  ArrowLeft,
  Store,
  ReceiptText,
  Lock,
  Smartphone,
  Check,
  Zap,
  Copy,
  ExternalLink,
} from 'lucide-react';

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planQuery = searchParams.get('plan') || 'growth';

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');

  // Selected plan and billing breakdown
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>(
    () => getPlanById(planQuery) || SUBSCRIPTION_PLANS[1]
  );
  const billing = calculateBillingBreakdown(selectedPlan.priceMonthlyINR);

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');

  // Interactive mock payment inputs
  const [upiId, setUpiId] = useState('merchant@okhdfcbank');
  const [upiQrView, setUpiQrView] = useState(false);
  const [cardNumber, setCardNumber] = useState('4532 8920 1102 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('834');
  const [cardHolder, setCardHolder] = useState('Founder Account');
  const [selectedBank, setSelectedBank] = useState('HDFC');
  const [copiedTx, setCopiedTx] = useState(false);

  // Simulation test mode control
  const [simulationMode, setSimulationMode] = useState<'success' | PaymentErrorReason>('success');

  // Result state
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [errorInfo, setErrorInfo] = useState<PaymentErrorInfo | null>(null);

  // Verify access and session
  useEffect(() => {
    async function verifyUser() {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          router.push('/login');
          return;
        }

        setUserEmail(user.email || '');

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, onboarding_status')
          .eq('id', user.id)
          .maybeSingle();

        if (!profile || profile.onboarding_status !== 'completed') {
          router.push('/onboarding');
          return;
        }

        setUserName(profile.full_name || 'Founder');
      } catch {
        router.push('/login');
      } finally {
        setLoadingInitial(false);
      }
    }

    verifyUser();
  }, [router]);

  // Update plan if query changes
  useEffect(() => {
    const plan = getPlanById(planQuery);
    if (plan) {
      setSelectedPlan(plan);
    }
  }, [planQuery]);

  // Countdown auto-redirect on success
  useEffect(() => {
    if (!paymentSuccess) return;

    if (countdown <= 0) {
      router.push('/dashboard');
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [paymentSuccess, countdown, router]);

  const handleExecutePayment = async () => {
    setProcessing(true);
    setErrorInfo(null);

    try {
      const response = await processPayment({
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        amountINR: billing.totalAmountINR,
        paymentMethod,
        customerEmail: userEmail,
        customerName: userName,
        simulationMode,
      });

      if (response.success) {
        // Persist subscription activation into user metadata
        const supabase = createClient();
        await supabase.auth.updateUser({
          data: {
            subscription_status: 'active',
            subscription_plan: selectedPlan.id,
            subscription_plan_name: selectedPlan.name,
            subscription_stores_allowed: selectedPlan.storesAllowed,
            subscription_users_allowed: selectedPlan.usersAllowed,
            subscription_ai_credits: selectedPlan.aiCreditsMonthly,
            subscription_transaction_id: response.transactionId,
            subscription_activated_at: response.paidAt || new Date().toISOString(),
          },
        });

        setTransactionId(response.transactionId || 'NX-PAY-SUCCESS');
        setPaymentSuccess(true);
      } else if (response.error) {
        setErrorInfo(response.error);
      }
    } catch {
      setErrorInfo(PAYMENT_ERROR_CATALOG.unknown);
    } finally {
      setProcessing(false);
    }
  };

  const handleRetry = () => {
    setErrorInfo(null);
  };

  if (loadingInitial) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8 animate-pulse">
        <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--border-subtle)]" />
            <div className="w-32 h-6 rounded bg-[var(--border-subtle)]" />
          </div>
          <div className="w-24 h-4 rounded bg-[var(--border-subtle)]" />
        </header>

        <main className="w-full max-w-5xl mx-auto my-auto py-6 space-y-6">
          <div className="space-y-2">
            <div className="w-64 h-8 rounded-lg bg-[var(--border-subtle)]" />
            <div className="w-96 h-4 rounded bg-[var(--border-subtle)]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
                <div className="w-32 h-5 rounded bg-[var(--border-subtle)]" />
                <div className="grid grid-cols-3 gap-3">
                  <div className="h-20 rounded-xl bg-[var(--bg-surface-subtle)]" />
                  <div className="h-20 rounded-xl bg-[var(--bg-surface-subtle)]" />
                  <div className="h-20 rounded-xl bg-[var(--bg-surface-subtle)]" />
                </div>
                <div className="h-28 rounded-xl bg-[var(--bg-surface-subtle)]" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="p-6 rounded-[var(--radius-card-outer)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
                <div className="w-40 h-6 rounded bg-[var(--border-subtle)]" />
                <div className="h-32 rounded-xl bg-[var(--bg-surface-subtle)]" />
                <div className="w-full h-11 rounded-xl bg-[var(--border-subtle)]" />
              </div>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-5xl mx-auto pt-6 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="w-48 h-3 rounded bg-[var(--border-subtle)]" />
        </footer>
      </div>
    );
  }

  const handleCopyTransactionId = () => {
    if (!transactionId) return;
    navigator.clipboard.writeText(transactionId);
    setCopiedTx(true);
    setTimeout(() => setCopiedTx(false), 2000);
  };

  // Render Polished Fintech Payment Success State
  if (paymentSuccess) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
        <header className="w-full max-w-xl mx-auto flex items-center justify-between pb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[var(--primary)] font-semibold bg-[var(--primary-tint)] px-2.5 py-1 rounded-full border border-[var(--primary)]/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Payment Verified</span>
          </div>
        </header>

        <main id="main-content" className="w-full max-w-xl mx-auto my-auto py-4">
          <Card className="p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] text-center space-y-6">
            {/* Pulsing Success Badge */}
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full bg-[var(--primary-tint)] animate-ping opacity-25" />
              <div className="relative w-16 h-16 rounded-full bg-[var(--primary-tint)] border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary)] shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold tracking-wider uppercase text-[var(--primary)] font-mono">
                Subscription Activated
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Welcome to {selectedPlan.name}!
              </h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                Your payment was authorized successfully. Your direct-to-consumer commerce workspace is now active and ready.
              </p>
            </div>

            {/* Official Digital Invoice Receipt Card with Double-Bezel depth */}
            <div className="double-bezel text-left">
              <div className="double-bezel-inner space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                  <span className="font-semibold text-[var(--text-primary)] uppercase tracking-wider text-[11px]">
                    Tax Invoice & Receipt
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--primary-tint)] font-mono text-[10px] font-bold text-[var(--primary)] border border-[var(--status-success-border)]">
                    PAID • AUTHORIZED
                  </span>
                </div>

              <div className="flex justify-between items-center text-[var(--text-secondary)]">
                <span>Transaction Reference</span>
                <button
                  type="button"
                  onClick={handleCopyTransactionId}
                  className="flex items-center gap-1.5 font-mono font-semibold text-[var(--text-primary)] hover:text-[var(--primary)] transition-colors cursor-pointer"
                  title="Click to copy reference ID"
                >
                  <span>{transactionId}</span>
                  <Copy className="w-3 h-3 text-[var(--text-muted)]" />
                  {copiedTx && (
                    <span className="text-[10px] text-[var(--primary)] font-bold">Copied!</span>
                  )}
                </button>
              </div>

              <div className="flex justify-between items-center text-[var(--text-secondary)]">
                <span>Plan Subscribed</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {selectedPlan.name} Plan • {selectedPlan.storesAllowed} {selectedPlan.storesAllowed === 1 ? 'Store' : 'Stores'}
                </span>
              </div>

              <div className="flex justify-between items-center text-[var(--text-secondary)]">
                <span>Billing Account</span>
                <span className="font-mono text-[var(--text-primary)]">{userEmail}</span>
              </div>

              <div className="flex justify-between items-center text-[var(--text-secondary)]">
                <span>Payment Method</span>
                <span className="font-medium text-[var(--text-primary)] uppercase text-[11px]">
                  {paymentMethod === 'upi' ? 'UPI / QR' : paymentMethod === 'card' ? 'Debit/Credit Card' : 'Net Banking'}
                </span>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-subtle)] flex justify-between items-center">
                <div>
                  <span className="block font-bold text-[var(--text-primary)] text-sm">Amount Paid</span>
                  <span className="text-[10px] text-[var(--text-muted)]">Includes 18% GST (CGST 9% + SGST 9%)</span>
                </div>
                <span className="font-mono font-extrabold text-lg text-[var(--primary)]">
                  {formatINR(billing.totalAmountINR)}
                </span>
              </div>
            </div>
          </div>

            {/* Countdown Auto-Redirect & CTA */}
            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                className="w-full font-bold shadow-[0_4px_14px_rgba(0,128,96,0.25)]"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => router.push('/dashboard')}
              >
                Proceed to Dashboard ({countdown}s)
              </Button>

              {/* Progress Countdown Bar */}
              <div className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[var(--primary)] h-full origin-left transition-transform duration-1000 ease-linear will-change-transform"
                  style={{ transform: `scaleX(${Math.min(1, Math.max(0, (3 - countdown) / 3))})` }}
                />
              </div>
            </div>
          </Card>
        </main>

        <footer className="w-full max-w-xl mx-auto pt-6 text-center text-xs text-[var(--text-muted)]">
          NexoraPad • Unified Commerce Intelligence OS • Secure 256-bit Encrypted
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
                Nexora<span className="text-[var(--primary)]">Pad</span>
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--primary)]/20">
                Checkout
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Lock className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>256-Bit SSL Encrypted</span>
          </div>

          <Link
            href="/subscription"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Change Plan</span>
          </Link>
        </div>
      </header>

      {/* Main Payment Checkout Form */}
      <main id="main-content" className="w-full max-w-5xl mx-auto my-auto py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Complete Your Subscription
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Select your payment method and authorize your merchant subscription to activate your dashboard.
            </p>
          </div>
          <div className="flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-white border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] shadow-xs">
            <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0" />
            <span className="font-medium">Direct Gateway Authorization</span>
          </div>
        </div>

        {/* Failure Alert Banner (when error triggered) */}
        {errorInfo && (
          <Card className="p-5 rounded-[var(--radius-lg)] border border-red-300 bg-red-50/90 shadow-sm space-y-3 transition-all animate-in fade-in duration-200">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white border border-red-200 flex items-center justify-center text-red-600 shrink-0 mt-0.5 shadow-xs">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <h2 className="text-sm font-bold text-red-900">
                  {errorInfo.title}
                </h2>
                <p className="text-xs text-red-700 leading-relaxed">
                  {errorInfo.message}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-red-200/60">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                className="bg-white border-red-300 text-red-800 hover:bg-red-50 font-semibold text-xs shadow-xs"
              >
                {errorInfo.suggestedActionLabel}
              </Button>

              <Link href="/subscription">
                <Button variant="ghost" size="sm" className="text-xs text-red-700 hover:bg-red-100/50">
                  Choose Another Plan
                </Button>
              </Link>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Payment Method Selection & Method Details (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Payment Method Card */}
            <Card className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Payment Method
                </h2>
                <span className="text-[11px] text-[var(--text-muted)] font-medium">
                  Select payment gateway
                </span>
              </div>

              {/* Payment Method Selector Grid */}
              <div className="grid grid-cols-3 gap-3">
                {/* UPI Option */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3.5 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer relative ${
                    paymentMethod === 'upi'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)]/40 ring-2 ring-[var(--primary)]/30 shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-white hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                      paymentMethod === 'upi' ? 'bg-[var(--primary)] text-white' : 'bg-white border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}>
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'upi' ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-[var(--border-strong)]'
                    }`}>
                      {paymentMethod === 'upi' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">UPI / QR</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Instant • GPay / PhonePe</span>
                  </div>
                </button>

                {/* Card Option */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3.5 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer relative ${
                    paymentMethod === 'card'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)]/40 ring-2 ring-[var(--primary)]/30 shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-white hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                      paymentMethod === 'card' ? 'bg-[var(--primary)] text-white' : 'bg-white border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}>
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'card' ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-[var(--border-strong)]'
                    }`}>
                      {paymentMethod === 'card' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">Debit / Credit</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Visa / RuPay / MC</span>
                  </div>
                </button>

                {/* Net Banking Option */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-3.5 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer relative ${
                    paymentMethod === 'netbanking'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)]/40 ring-2 ring-[var(--primary)]/30 shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-white hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                      paymentMethod === 'netbanking' ? 'bg-[var(--primary)] text-white' : 'bg-white border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}>
                      <Building className="w-4 h-4" />
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === 'netbanking' ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-[var(--border-strong)]'
                    }`}>
                      {paymentMethod === 'netbanking' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">Net Banking</span>
                    <span className="text-[10px] text-[var(--text-muted)]">50+ Indian Banks</span>
                  </div>
                </button>
              </div>

              {/* Realistic Interactive Method Inputs */}
              <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-4">
                {/* UPI Form */}
                {paymentMethod === 'upi' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="upi-id-input" className="block text-xs font-bold text-[var(--text-primary)]">
                        Virtual Payment Address (UPI ID)
                      </label>
                      <button
                        type="button"
                        onClick={() => setUpiQrView(!upiQrView)}
                        className="text-[11px] font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode className="w-3 h-3" />
                        <span>{upiQrView ? 'Enter UPI ID instead' : 'Scan QR code'}</span>
                      </button>
                    </div>

                    {!upiQrView ? (
                      <>
                        <div className="flex gap-2">
                          <input
                            id="upi-id-input"
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="merchant@okhdfcbank"
                            className="flex-1 h-11 min-h-[44px] px-3.5 rounded-xl bg-white border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)]"
                          />
                          <div className="px-3.5 h-11 min-h-[44px] rounded-xl bg-white border border-[var(--border-strong)] flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                            <Check className="w-3.5 h-3.5" />
                            <span>Verified</span>
                          </div>
                        </div>

                        {/* Quick UPI Providers */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-[11px] text-[var(--text-muted)] font-medium">Popular handles:</span>
                          {['@okhdfcbank', '@okicici', '@paytm', '@ybl'].map((handle) => (
                            <button
                              key={handle}
                              type="button"
                              onClick={() => setUpiId(`merchant${handle}`)}
                              className="px-3 py-1.5 rounded-lg bg-white border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-pointer min-h-[38px] flex items-center"
                            >
                              {handle}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      /* QR Code Scan Mode */
                      <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center space-y-2">
                        <div className="w-32 h-32 p-2 rounded-lg bg-white border-2 border-[var(--primary)] flex items-center justify-center shadow-xs">
                          <QrCode className="w-24 h-24 text-[var(--text-primary)]" />
                        </div>
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          Scan with Google Pay, PhonePe, or Paytm
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          Amount: {formatINR(billing.totalAmountINR)} • Dynamic merchant QR
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Form */}
                {paymentMethod === 'card' && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label htmlFor="payment-card-number" className="block text-xs font-bold text-[var(--text-primary)]">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          id="payment-card-number"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="•••• •••• •••• 4242"
                          className="w-full h-11 min-h-[44px] pl-3.5 pr-24 rounded-xl bg-white border border-[var(--border-strong)] text-sm font-mono tabular-nums font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)]"
                        />
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-bold text-[var(--text-muted)]">
                          <span className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">VISA</span>
                          <span className="px-1.5 py-0.5 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">RuPay</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label htmlFor="payment-card-expiry" className="block text-xs font-bold text-[var(--text-primary)]">
                          Expiry Date
                        </label>
                        <input
                          id="payment-card-expiry"
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM / YY"
                          className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-white border border-[var(--border-strong)] text-sm font-mono tabular-nums font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="payment-card-cvv" className="block text-xs font-bold text-[var(--text-primary)]">
                          Security CVV
                        </label>
                        <div className="relative">
                          <input
                            id="payment-card-cvv"
                            type="password"
                            value={cardCvv}
                            maxLength={4}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full h-11 min-h-[44px] pl-3.5 pr-8 rounded-xl bg-white border border-[var(--border-strong)] text-sm font-mono tabular-nums font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)]"
                          />
                          <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] absolute right-2.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="payment-card-holder" className="block text-xs font-bold text-[var(--text-primary)]">
                        Name on Card
                      </label>
                      <input
                        id="payment-card-holder"
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Founder Full Name"
                        className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-white border border-[var(--border-strong)] text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)]"
                      />
                    </div>
                  </div>
                )}

                {/* Net Banking Form */}
                {paymentMethod === 'netbanking' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-[var(--text-primary)]">
                      Popular Indian Banks
                    </label>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'HDFC', name: 'HDFC Bank' },
                        { id: 'ICICI', name: 'ICICI Bank' },
                        { id: 'SBI', name: 'State Bank of India' },
                        { id: 'AXIS', name: 'Axis Bank' },
                      ].map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-2.5 rounded-[var(--radius-md)] border text-left transition-all cursor-pointer ${
                            selectedBank === bank.id
                              ? 'border-[var(--primary)] bg-white ring-1 ring-[var(--primary)] shadow-xs'
                              : 'border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span className="block text-xs font-bold text-[var(--text-primary)]">{bank.id}</span>
                          <span className="text-[10px] text-[var(--text-muted)] truncate block">{bank.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1 pt-1">
                      <label htmlFor="other-banks-select" className="block text-[11px] font-semibold text-[var(--text-muted)]">
                        Or choose from 50+ other Indian retail banks:
                      </label>
                      <select
                        id="other-banks-select"
                        className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-white border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] cursor-pointer"
                      >
                        <option>Kotak Mahindra Bank</option>
                        <option>Punjab National Bank</option>
                        <option>Bank of Baroda</option>
                        <option>IndusInd Bank</option>
                        <option>Yes Bank</option>
                        <option>IDFC FIRST Bank</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Professional Sandbox Testing Controller */}
            <Card className="p-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[var(--primary)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Sandbox Simulation Engine
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--primary)]/20">
                  Interactive Test Harness
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Choose the transaction authorization outcome you wish to simulate. This allows you to verify successful account provisioning or test specific banking failure states with contextual recovery.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="simulation-mode-select"
                  className="block text-xs font-bold text-[var(--text-primary)]"
                >
                  Simulated Gateway Response
                </label>
                <select
                  id="simulation-mode-select"
                  value={simulationMode}
                  onChange={(e) => setSimulationMode(e.target.value as 'success' | PaymentErrorReason)}
                  className="w-full h-11 min-h-[44px] px-3.5 rounded-xl bg-white border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] cursor-pointer"
                >
                  <option value="success">✅ Simulate Successful Payment (Instant Activation)</option>
                  <option value="payment_declined">❌ Simulate: Payment Declined by Bank</option>
                  <option value="insufficient_funds">❌ Simulate: Insufficient Account Balance</option>
                  <option value="network_error">❌ Simulate: Network Connection Lost</option>
                  <option value="gateway_error">❌ Simulate: Payment Gateway Unavailable</option>
                  <option value="timeout">❌ Simulate: Transaction Timed Out</option>
                  <option value="cancelled">❌ Simulate: User Cancelled Payment</option>
                  <option value="unknown">❌ Simulate: General Processing Exception</option>
                </select>
              </div>

              {/* Primary Action Button */}
              <Button
                variant="primary"
                size="lg"
                className="w-full font-bold shadow-[0_4px_14px_rgba(0,128,96,0.25)] text-sm py-2.5"
                isLoading={processing}
                leftIcon={!processing ? <Lock className="w-4 h-4" /> : undefined}
                onClick={handleExecutePayment}
              >
                {processing ? 'Securing Payment with Gateway...' : `Pay ${formatINR(billing.totalAmountINR)} & Activate Subscription`}
              </Button>

              <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[var(--text-muted)]">
                <span className="flex items-center gap-1">
                  <Check className="w-3 h-3 text-[var(--primary)]" />
                  Instant Activation
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Check className="w-3 h-3 text-[var(--primary)]" />
                  GST Tax Invoice
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Check className="w-3 h-3 text-[var(--primary)]" />
                  Cancel Anytime
                </span>
              </div>
            </Card>
          </div>

          {/* Right Column: Plan Order Summary & Trust Guarantee (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="p-5 sm:p-6 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-5">
              <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] font-mono">
                    Plan Order Summary
                  </span>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    {selectedPlan.name} Plan
                  </h2>
                </div>
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-[var(--primary-tint)] text-[var(--primary)] border border-[var(--primary)]/20">
                  Monthly Cycle
                </span>
              </div>

              {/* Core Operational Specs */}
              <div className="space-y-2.5 text-xs text-[var(--text-secondary)]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Store className="w-3.5 h-3.5 text-[var(--primary)]" />
                    Store Connections
                  </span>
                  <strong className="text-[var(--text-primary)] font-semibold">
                    {selectedPlan.storesAllowed} {selectedPlan.storesAllowed === 1 ? 'Store' : 'Stores Allowed'}
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                    Team Member Seats
                  </span>
                  <strong className="text-[var(--text-primary)] font-semibold">
                    {selectedPlan.usersAllowed} Users (Custom Roles)
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-[var(--primary)]" />
                    Order Webhook Sync
                  </span>
                  <strong className="text-[var(--primary)] font-semibold">
                    Real-Time Ingestion
                  </strong>
                </div>
              </div>

              {/* Itemized Price Breakdown */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Monthly Subscription</span>
                  <span className="font-mono">{formatINR(billing.subtotalINR)}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>CGST (9%)</span>
                  <span className="font-mono">{formatINR(Math.round(billing.gstAmountINR / 2))}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>SGST (9%)</span>
                  <span className="font-mono">{formatINR(Math.round(billing.gstAmountINR / 2))}</span>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-[var(--border-subtle)]">
                  <div>
                    <span className="block font-bold text-sm text-[var(--text-primary)]">Total Amount Due</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Including all Indian applicable taxes</span>
                  </div>
                  <span className="font-mono text-xl font-extrabold text-[var(--primary)]">
                    {formatINR(billing.totalAmountINR)}
                  </span>
                </div>
              </div>

              {/* Trust & Compliance Callout */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-[11px] text-[var(--text-muted)]">
                <div className="flex items-start gap-2">
                  <ReceiptText className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                  <span>
                    Official B2B GST tax invoice with input tax credit eligibility generated automatically upon payment.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                  <span>
                    Tenant-isolated PostgreSQL database with Row Level Security enforcing strict data boundaries.
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
        <span>NexoraPad • Unified Commerce Intelligence OS</span>
        <span>256-bit Encrypted Payment Sandbox</span>
      </footer>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
          <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
          <p className="text-xs text-[var(--text-muted)] font-medium">Loading checkout...</p>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
