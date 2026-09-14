import type { TenantScopedEntity } from '@/types/common';

export interface PaymentTransaction extends TenantScopedEntity {
  orderId: string;
  gateway: 'razorpay' | 'stripe' | 'cod' | 'phonepe';
  transactionId: string;
  amount: number;
  fee: number;
  status: 'captured' | 'failed' | 'refunded';
  errorCode: string | null;
  failureReason: string | null;
}
