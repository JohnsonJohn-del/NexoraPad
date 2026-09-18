/**
 * NexoraPad Subscription Plans Configuration
 * Indian Pricing in INR (₹)
 * 
 * Rules:
 * - Basic: 1 store
 * - Second: up to 3 stores
 * - Final: up to 5 stores
 * - Founder is admin with full control; customizable role permissions
 * - AI Insights credit allowances scaled by plan
 */

export interface SubscriptionPlan {
  id: 'starter' | 'growth' | 'scale';
  name: string;
  tagline: string;
  priceMonthlyINR: number;
  storesAllowed: number;
  usersAllowed: number | 'Unlimited';
  aiCreditsMonthly: number;
  isPopular?: boolean;
  badge?: string;
  features: string[];
  description: string;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For emerging D2C brands establishing their online presence.',
    priceMonthlyINR: 2499,
    storesAllowed: 1,
    usersAllowed: 2,
    aiCreditsMonthly: 50,
    badge: 'Standard',
    features: [
      '1 Shopify Store connection',
      'Up to 2 team members (Admin + 1 Member)',
      '50 AI Insights credits / month',
      'Daily Gross vs. Net Revenue calculation',
      'Automated Shopify order webhook ingestion',
      'Standard email & community support',
    ],
    description: 'Essential commerce normalization and True Net Profit tracking for single-store brands.',
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'For scaling D2C brands fighting marketing waste & RTO bleed.',
    priceMonthlyINR: 5999,
    storesAllowed: 3,
    usersAllowed: 5,
    aiCreditsMonthly: 250,
    isPopular: true,
    badge: 'Recommended',
    features: [
      'Up to 3 Shopify Stores under 1 brand account',
      'Up to 5 team members with customizable permissions',
      '250 AI Insights credits / month',
      'Automated Profit Leak & Margin Alert engine',
      'Real-time Meta Ads ROAS & ad-spend attribution',
      'Shiprocket / Courier RTO & NDR bleed detection',
      'Priority ticket & chat support',
    ],
    description: 'Advanced analytics, marketing attribution, and courier return leak mitigation for growing brands.',
  },
  {
    id: 'scale',
    name: 'Scale',
    tagline: 'For established high-volume brands and omnichannel merchants.',
    priceMonthlyINR: 12999,
    storesAllowed: 5,
    usersAllowed: 'Unlimited',
    aiCreditsMonthly: 1000,
    badge: 'Enterprise',
    features: [
      'Up to 5 Shopify Stores with cross-store rollups',
      'Unlimited team members with granular role matrices',
      '1,000 AI Insights credits / month',
      'Custom COGS, landed cost & logistics rule engine',
      'Dedicated courier NDR rescue workflows',
      'Multi-gateway reconciliation (Razorpay, Cashfree, COD)',
      'Dedicated account manager & 1-hour SLA',
    ],
    description: 'Full-stack commerce intelligence, multi-store rollups, and customized operational rules.',
  },
];

export function getPlanById(id: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === id);
}

export function calculateBillingBreakdown(priceINR: number) {
  const gstRate = 0.18; // 18% Indian GST
  const gstAmount = Math.round(priceINR * gstRate);
  const totalAmount = priceINR + gstAmount;

  return {
    subtotalINR: priceINR,
    gstRate: '18% GST',
    gstAmountINR: gstAmount,
    totalAmountINR: totalAmount,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
