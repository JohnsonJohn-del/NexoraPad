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
  Sparkles,
  ReceiptText,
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
        <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-medium">
          Preparing checkout...
        </p>
      </div>
    );
  }

  // Render Polished Payment Success State
  if (paymentSuccess) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
        <header className="w-full max-w-xl mx-auto flex items-center justify-between pb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
              N
            </div>
            <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
              Nexora<span className="text-[var(--primary)]">Pad</span>
            </span>
          </div>
        </header>

        <main id="main-content" className="w-full max-w-xl mx-auto my-auto py-4">
          <Card className="p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[var(--primary-tint)] border border-[var(--status-success-border)] flex items-center justify-center mx-auto text-[var(--primary)]">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-[var(--primary)] font-mono">
                Transaction Confirmed
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Subscription Activated!
              </h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Your payment was processed successfully. Your merchant account is now activated on the <strong>{selectedPlan.name} Plan</strong>.
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-left space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-[var(--text-muted)]">
                <span>Transaction Ref</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {transactionId}
                </span>
              </div>
              <div className="flex justify-between items-center text-[var(--text-muted)]">
                <span>Plan Subscribed</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {selectedPlan.name} Plan ({selectedPlan.storesAllowed} {selectedPlan.storesAllowed === 1 ? 'Store' : 'Stores'})
                </span>
              </div>
              <div className="flex justify-between items-center text-[var(--text-muted)]">
                <span>Amount Paid</span>
                <span className="font-mono font-bold text-[var(--primary)]">
                  {formatINR(billing.totalAmountINR)} (incl. 18% GST)
                </span>
              </div>
              <div className="flex justify-between items-center text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
                <span>Billing Account</span>
                <span className="font-mono text-[var(--text-secondary)]">{userEmail}</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                className="w-full font-semibold shadow-[var(--shadow-xs)]"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => router.push('/dashboard')}
              >
                Proceed to Dashboard ({countdown}s)
              </Button>
              <p className="text-[11px] text-[var(--text-muted)]">
                Redirecting automatically in {countdown} seconds...
              </p>
            </div>
          </Card>
        </main>

        <footer className="w-full max-w-xl mx-auto pt-6 text-center text-xs text-[var(--text-muted)]">
          NexoraPad • Unified Commerce Intelligence OS
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-canvas)] p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between pb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-base shadow-sm">
            N
          </div>
          <span className="font-bold tracking-tight text-lg text-[var(--text-primary)]">
            Nexora<span className="text-[var(--primary)]">Pad</span>
          </span>
        </div>

        <Link
          href="/subscription"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Change Plan</span>
        </Link>
      </header>

      {/* Main Payment Checkout Form */}
      <main id="main-content" className="w-full max-w-4xl mx-auto my-auto py-4 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Checkout & Subscription Simulation
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Complete your subscription setup. Test both successful payments and specific failure scenarios below.
          </p>
        </div>

        {/* Failure Banner (if error triggered) */}
        {errorInfo && (
          <Card className="p-5 rounded-[var(--radius-lg)] border border-[var(--status-error-border)] bg-[var(--status-error-bg)] space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white border border-[var(--status-error-border)] flex items-center justify-center text-[var(--status-error-text)] shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1 flex-1">
                <h2 className="text-sm font-bold text-[var(--status-error-text)]">
                  {errorInfo.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {errorInfo.message}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--status-error-border)]/40">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                className="bg-white font-semibold text-xs"
              >
                {errorInfo.suggestedActionLabel}
              </Button>

              <Link href="/subscription">
                <Button variant="ghost" size="sm" className="text-xs">
                  Choose Another Plan
                </Button>
              </Link>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Column: Payment Interface & Simulation Controls (7 cols) */}
          <div className="md:col-span-7 space-y-5">
            {/* Payment Method Selector */}
            <Card className="p-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Select Payment Method
              </h2>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-[var(--primary)] mb-2" />
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">UPI / QR</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Instant pay</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[var(--primary)] mb-2" />
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">Card</span>
                    <span className="text-[10px] text-[var(--text-muted)]">Visa / RuPay</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-3 rounded-[var(--radius-md)] border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'netbanking'
                      ? 'border-[var(--primary)] bg-[var(--primary-tint)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  <Building className="w-4 h-4 text-[var(--primary)] mb-2" />
                  <div>
                    <span className="block text-xs font-bold text-[var(--text-primary)]">Net Banking</span>
                    <span className="text-[10px] text-[var(--text-muted)]">All banks</span>
                  </div>
                </button>
              </div>

              {/* Method Mock Details */}
              <div className="p-3 rounded-[var(--radius-md)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1">
                {paymentMethod === 'upi' && (
                  <p>
                    Simulated UPI: Google Pay, PhonePe, Paytm, or BHIM scan supported.
                  </p>
                )}
                {paymentMethod === 'card' && (
                  <p>
                    Simulated Cards: Debit & Credit cards issued by Indian and International banks.
                  </p>
                )}
                {paymentMethod === 'netbanking' && (
                  <p>
                    Simulated Net Banking: HDFC, ICICI, SBI, Axis Bank, and 50+ retail banks.
                  </p>
                )}
              </div>
            </Card>

            {/* Simulation Controller Panel (Testing Engine) */}
            <Card className="p-5 rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--primary)]/50 bg-[var(--primary-tint)]/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                    Payment Simulation Sandbox
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-[var(--text-muted)] border border-[var(--border-subtle)]">
                  Sandbox Active
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-normal">
                Choose the transaction outcome you wish to simulate. This lets you test both successful activation and each specific error recovery path.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="simulation-mode-select"
                  className="block text-xs font-bold text-[var(--text-primary)]"
                >
                  Simulation Outcome
                </label>
                <select
                  id="simulation-mode-select"
                  value={simulationMode}
                  onChange={(e) => setSimulationMode(e.target.value as 'success' | PaymentErrorReason)}
                  className="w-full h-9 px-3 rounded-[var(--radius-md)] bg-white border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-ring)] cursor-pointer"
                >
                  <option value="success">✅ Simulate Successful Payment</option>
                  <option value="payment_declined">❌ Simulate: Payment Declined by Bank</option>
                  <option value="insufficient_funds">❌ Simulate: Insufficient Balance</option>
                  <option value="network_error">❌ Simulate: Network Connection Lost</option>
                  <option value="gateway_error">❌ Simulate: Payment Gateway Error</option>
                  <option value="timeout">❌ Simulate: Transaction Timed Out</option>
                  <option value="cancelled">❌ Simulate: Cancelled by User</option>
                  <option value="unknown">❌ Simulate: Unknown Processing Error</option>
                </select>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full font-bold shadow-[var(--shadow-xs)]"
                isLoading={processing}
                onClick={handleExecutePayment}
              >
                {processing ? 'Authorizing Payment...' : `Simulate Pay ${formatINR(billing.totalAmountINR)}`}
              </Button>
            </Card>
          </div>

          {/* Right Column: Order Summary & Plan Highlights (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <Card className="p-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] space-y-5">
              <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)] font-mono">
                    Selected Plan
                  </span>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">
                    {selectedPlan.name} Plan
                  </h2>
                </div>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                  Monthly
                </span>
              </div>

              {/* Plan Specs */}
              <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-[var(--primary)]" />
                    Stores Connected
                  </span>
                  <strong className="text-[var(--text-primary)] font-mono">
                    {selectedPlan.storesAllowed} {selectedPlan.storesAllowed === 1 ? 'Store' : 'Stores'}
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                    User Access
                  </span>
                  <strong className="text-[var(--text-primary)]">
                    {selectedPlan.usersAllowed} Users (Custom Roles)
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
                    AI Intelligence Credits
                  </span>
                  <strong className="text-[var(--text-primary)] font-mono">
                    {selectedPlan.aiCreditsMonthly.toLocaleString('en-IN')} / mo
                  </strong>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Plan Subtotal</span>
                  <span className="font-mono">{formatINR(billing.subtotalINR)}</span>
                </div>
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>Indian GST ({billing.gstRate})</span>
                  <span className="font-mono">{formatINR(billing.gstAmountINR)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[var(--text-primary)] pt-2 border-t border-[var(--border-subtle)]">
                  <span>Total Amount Due</span>
                  <span className="font-mono text-base text-[var(--primary)]">
                    {formatINR(billing.totalAmountINR)}
                  </span>
                </div>
              </div>

              {/* Trust Footer */}
              <div className="pt-2 text-[11px] text-[var(--text-muted)] flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <span>GST compliant invoice generated automatically upon confirmation.</span>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-4xl mx-auto pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-muted)] gap-2">
        <span>NexoraPad • Unified Commerce Intelligence OS</span>
        <span>Secure 256-bit Encrypted Simulation</span>
      </footer>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] gap-3">
          <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin" />
          <p className="text-xs text-[var(--text-muted)] font-medium">Loading checkout...</p>
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
