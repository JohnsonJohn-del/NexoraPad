/**
 * NexoraPad Payment Simulation Engine
 * 
 * Decoupled payment processing abstraction.
 * Currently simulates transactions (success and distinguishable failure modes).
 * Structured so that this layer can later be swapped with real Razorpay / Stripe
 * integrations without changing subscription UI components.
 */

export type PaymentErrorReason =
  | 'payment_declined'
  | 'insufficient_funds'
  | 'network_error'
  | 'gateway_error'
  | 'timeout'
  | 'cancelled'
  | 'unknown';

export interface PaymentErrorInfo {
  reason: PaymentErrorReason;
  title: string;
  message: string;
  suggestedActionLabel: string;
  suggestedActionType: 'retry' | 'change_method' | 'change_plan' | 'retry_later';
}

export const PAYMENT_ERROR_CATALOG: Record<PaymentErrorReason, PaymentErrorInfo> = {
  payment_declined: {
    reason: 'payment_declined',
    title: 'Payment Declined by Bank',
    message: 'Your card issuer or banking partner could not authorize this transaction. Please verify your card details or contact your bank.',
    suggestedActionLabel: 'Try Another Payment Method',
    suggestedActionType: 'change_method',
  },
  insufficient_funds: {
    reason: 'insufficient_funds',
    title: 'Insufficient Balance',
    message: 'The transaction could not proceed because the selected payment account has insufficient balance or credit limit.',
    suggestedActionLabel: 'Try Another Payment Method',
    suggestedActionType: 'change_method',
  },
  network_error: {
    reason: 'network_error',
    title: 'Network Connection Interrupted',
    message: 'Communication with the payment verification system was interrupted before completion. No funds were debited.',
    suggestedActionLabel: 'Retry Payment',
    suggestedActionType: 'retry',
  },
  gateway_error: {
    reason: 'gateway_error',
    title: 'Payment Gateway Temporarily Unavailable',
    message: 'The banking switch or payment partner is currently experiencing high latency or downtime. Please try again shortly.',
    suggestedActionLabel: 'Try Again Later',
    suggestedActionType: 'retry_later',
  },
  timeout: {
    reason: 'timeout',
    title: 'Transaction Verification Timed Out',
    message: 'The banking server took too long to confirm authentication. If money was debited from your account, it will automatically reverse within 24 hours.',
    suggestedActionLabel: 'Retry Verification',
    suggestedActionType: 'retry',
  },
  cancelled: {
    reason: 'cancelled',
    title: 'Payment Cancelled by User',
    message: 'You have cancelled the authorization request before transaction confirmation.',
    suggestedActionLabel: 'Return to Payment',
    suggestedActionType: 'change_method',
  },
  unknown: {
    reason: 'unknown',
    title: 'Payment Processing Anomaly',
    message: 'An unexpected verification error occurred during transaction processing. Please try again or choose an alternative method.',
    suggestedActionLabel: 'Retry Payment',
    suggestedActionType: 'retry',
  },
};

export interface PaymentRequest {
  planId: 'starter' | 'growth' | 'scale';
  planName: string;
  amountINR: number;
  paymentMethod: 'upi' | 'card' | 'netbanking';
  customerEmail: string;
  customerName: string;
  simulationMode?: 'success' | PaymentErrorReason;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  paidAt?: string;
  amountINR?: number;
  planId?: string;
  error?: PaymentErrorInfo;
}

/**
 * Simulates a payment transaction with simulated network latency.
 * Replaceable with real Razorpay Checkout / Order verification in future.
 */
export async function processPayment(request: PaymentRequest): Promise<PaymentResponse> {
  // Simulate network latency (between 600ms and 1200ms)
  await new Promise((resolve) => setTimeout(resolve, 800));

  const mode = request.simulationMode || 'success';

  if (mode === 'success') {
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const txId = `NX-PAY-${randomSuffix}`;

    return {
      success: true,
      transactionId: txId,
      paidAt: new Date().toISOString(),
      amountINR: request.amountINR,
      planId: request.planId,
    };
  }

  // Simulated Failure Response
  const errorInfo = PAYMENT_ERROR_CATALOG[mode] || PAYMENT_ERROR_CATALOG.unknown;
  return {
    success: false,
    error: errorInfo,
  };
}
