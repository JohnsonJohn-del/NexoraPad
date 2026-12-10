import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  createNotification,
  recordActivityLog,
  NotificationCategory,
  NotificationSeverity,
} from '@/lib/services/notification-service';

interface ScenarioDefinition {
  category: 'inventory' | 'order' | 'payment' | 'logistics' | 'integration';
  notifCategory: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
}

const SCENARIO_MAP: Record<string, ScenarioDefinition> = {
  // A. Inventory Events
  stock_reaches_zero: {
    category: 'inventory',
    notifCategory: 'inventory',
    severity: 'error',
    title: 'Product Stock Reached Zero',
    message: '[TEST] SKU NEX-EAR-01 stock depleted to 0 units.',
  },
  last_unit_sold: {
    category: 'inventory',
    notifCategory: 'inventory',
    severity: 'warning',
    title: 'Last Available Unit Sold',
    message: '[TEST] Final unit of SKU NEX-EAR-01 sold; reorder triggered.',
  },
  low_stock_threshold: {
    category: 'inventory',
    notifCategory: 'inventory',
    severity: 'warning',
    title: 'Low Stock Threshold Reached',
    message: '[TEST] Only 5 units remaining for SKU NEX-TRK-02.',
  },
  out_of_stock: {
    category: 'inventory',
    notifCategory: 'inventory',
    severity: 'error',
    title: 'SKU Out of Stock',
    message: '[TEST] SKU NEX-EAR-01 is out of stock and hidden from fulfillment.',
  },
  inventory_replenished: {
    category: 'inventory',
    notifCategory: 'inventory',
    severity: 'success',
    title: 'Inventory Replenished',
    message: '[TEST] Warehouse stock for SKU NEX-EAR-01 replenished by +50 units.',
  },

  // B. Order Events
  order_created: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'success',
    title: 'New Order Received',
    message: '[TEST] Order #SIM-1099 placed successfully (₹3,499).',
  },
  order_creation_failed: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'error',
    title: 'Order Creation Failed',
    message: '[TEST] Order ingestion failed validation: missing SKU mapping.',
  },
  order_cancelled: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'warning',
    title: 'Order Cancelled',
    message: '[TEST] Order #SIM-1099 was cancelled by customer.',
  },
  order_fulfilled: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'success',
    title: 'Order Fulfilled',
    message: '[TEST] Order #SIM-1099 packed and handed over to courier.',
  },
  order_fulfillment_failed: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'error',
    title: 'Order Fulfillment Failed',
    message: '[TEST] AWB assignment failed for #SIM-1099: pincode unserviceable.',
  },
  order_delayed: {
    category: 'order',
    notifCategory: 'orders',
    severity: 'warning',
    title: 'Order Dispatch Delayed',
    message: '[TEST] Order #SIM-1099 exceeded 36h dispatch SLA.',
  },

  // C. Payment Events
  payment_succeeded: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'success',
    title: 'Payment Captured',
    message: '[TEST] Razorpay payment pay_SIM_001 captured (₹3,499).',
  },
  payment_failed: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'error',
    title: 'Payment Failed',
    message: '[TEST] Razorpay payment pay_SIM_002 failed: BAD_REQUEST_ERROR.',
  },
  payment_pending: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'warning',
    title: 'Payment Pending',
    message: '[TEST] UPI collect request awaiting customer authorization.',
  },
  payment_stuck: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'error',
    title: 'Payment Stuck in Processing',
    message: '[TEST] Payment pay_SIM_003 stuck in authorized state > 30 mins.',
  },
  payment_refunded: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'info',
    title: 'Payment Refunded',
    message: '[TEST] Full refund processed for pay_SIM_001 (₹3,499).',
  },
  refund_failed: {
    category: 'payment',
    notifCategory: 'payments',
    severity: 'error',
    title: 'Refund Processing Failed',
    message: '[TEST] Razorpay refund failed due to insufficient settlement balance.',
  },

  // D. Return and Logistics Events
  return_requested: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'info',
    title: 'Return Requested',
    message: '[TEST] Customer requested return for order #SIM-1099.',
  },
  return_approved: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'success',
    title: 'Return Approved',
    message: '[TEST] Reverse pickup scheduled for return #RMA-1099.',
  },
  return_rejected: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'warning',
    title: 'Return Rejected',
    message: '[TEST] Return #RMA-1099 rejected after QC window check.',
  },
  shipment_delayed: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'warning',
    title: 'Shipment Delayed',
    message: '[TEST] AWB 59629792099 delayed at hub due to weather.',
  },
  delivery_failed: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'error',
    title: 'Delivery Failed (NDR)',
    message: '[TEST] Courier reported NDR for AWB 59629792099: Customer unreachable.',
  },
  rto_occurred: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'error',
    title: 'RTO Initiated',
    message: '[TEST] Return-to-Origin triggered for AWB 59629792099.',
  },
  shipment_delivered: {
    category: 'logistics',
    notifCategory: 'logistics',
    severity: 'success',
    title: 'Shipment Delivered',
    message: '[TEST] AWB 59629792099 delivered to consignee.',
  },

  // E. Integration Events
  shopify_sync_failed: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'error',
    title: 'Shopify Synchronization Failed',
    message: '[TEST] Shopify API returned 401 Unauthorized during catalog sync.',
  },
  razorpay_auth_failed: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'error',
    title: 'Razorpay Authentication Failed',
    message: '[TEST] Razorpay key_secret rejected by /v1/payments.',
  },
  shiprocket_api_failed: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'error',
    title: 'Shiprocket API Error',
    message: '[TEST] Shiprocket /external/orders returned 503 Service Unavailable.',
  },
  webhook_received: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'info',
    title: 'Webhook Received',
    message: '[TEST] Verified webhook payload received on /api/webhooks/shopify.',
  },
  webhook_processing_failed: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'error',
    title: 'Webhook Processing Failed',
    message: '[TEST] Webhook payload failed schema validation.',
  },
  api_retry_succeeded: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'success',
    title: 'API Retry Succeeded',
    message: '[TEST] Exponential backoff retry succeeded on attempt #2.',
  },
  api_retry_failed: {
    category: 'integration',
    notifCategory: 'integrations',
    severity: 'error',
    title: 'API Retry Exhausted',
    message: '[TEST] Integration sync failed after 3 retry attempts.',
  },
};

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('simulator_events')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ events: data || [] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load simulator events' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scenario, customPayload } = (await request.json()) as {
      scenario?: string;
      customPayload?: Record<string, unknown>;
    };

    if (!scenario || !SCENARIO_MAP[scenario]) {
      return NextResponse.json({ error: 'Unknown simulator scenario' }, { status: 400 });
    }

    const def = SCENARIO_MAP[scenario];
    const payload = {
      is_test: true,
      scenario,
      category: def.category,
      timestamp: new Date().toISOString(),
      ...(customPayload || {}),
    };

    // 1. Trigger real notification engine (isolated with isTest: true)
    const notifRes = await createNotification(supabase, {
      userId: user.id,
      category: def.notifCategory,
      severity: def.severity,
      title: def.title,
      message: def.message,
      isTest: true,
      metadata: payload,
    });

    // 2. Record audit trail
    await recordActivityLog(supabase, {
      userId: user.id,
      actor: 'NexoraPad Event Simulator (TEST MODE)',
      action: `Simulated event: ${scenario}`,
      entityType: 'simulator_event',
      status: def.severity === 'error' ? 'error' : def.severity === 'warning' ? 'warning' : 'success',
      details: payload,
    });

    // 3. Persist isolated simulator verification record
    const { data: simRow, error: simErr } = await supabase
      .from('simulator_events')
      .insert({
        user_id: user.id,
        category: def.category,
        scenario,
        payload,
        received: true,
        processed: true,
        persisted: !notifRes.error,
        reflected_in_app: Boolean(notifRes.notification?.id),
        notification_id: notifRes.notification?.id || null,
        processing_result: {
          notificationCreated: notifRes.success,
          notificationId: notifRes.notification?.id || null,
        },
        error_message: notifRes.error || null,
      })
      .select()
      .single();

    if (simErr) {
      return NextResponse.json({ error: simErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      event: simRow,
      notification: notifRes.notification || null,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Simulator execution failed' },
      { status: 500 }
    );
  }
}
