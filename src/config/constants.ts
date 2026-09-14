export const APP_CONSTANTS = {
  DEFAULT_LOCALE: 'en-IN',
  DEFAULT_CURRENCY: 'INR',
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  SUPPORTED_CURRENCIES: ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'] as const,
  INTEGRATION_PROVIDERS: {
    SHOPIFY: 'shopify',
    META_ADS: 'meta_ads',
    GOOGLE_ADS: 'google_ads',
    RAZORPAY: 'razorpay',
    STRIPE: 'stripe',
    SHIPROCKET: 'shiprocket',
    DELHIVERY: 'delhivery',
  } as const,
  ORDER_STATUSES: {
    PENDING: 'pending',
    PAID: 'paid',
    FULFILLED: 'fulfilled',
    CANCELLED: 'cancelled',
    RTO_INITIATED: 'rto_initiated',
    RTO_DELIVERED: 'rto_delivered',
  } as const,
} as const;
