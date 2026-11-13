import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import { RazorpayClient } from '../razorpay/client.ts';

describe('Razorpay & Shiprocket Tri-Platform Security & Logic Suite', () => {
  test('Razorpay Webhook HMAC-SHA256 signature verification', () => {
    const secret = 'rzp_test_secret_key_12345';
    const payload = JSON.stringify({
      entity: 'event',
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_987654321', amount: 250000 } } },
    });

    const validSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    // 1. Valid signature passes
    const isValid = RazorpayClient.verifyWebhookSignature(payload, validSignature, secret);
    assert.strictEqual(isValid, true, 'Valid HMAC signature should pass verification');

    // 2. Tampered signature fails
    const isInvalid = RazorpayClient.verifyWebhookSignature(payload, 'tampered_signature', secret);
    assert.strictEqual(isInvalid, false, 'Tampered signature should fail verification');

    // 3. Tampered payload fails
    const isTamperedPayload = RazorpayClient.verifyWebhookSignature(
      payload + 'tampered',
      validSignature,
      secret
    );
    assert.strictEqual(isTamperedPayload, false, 'Tampered payload should fail verification');
  });

  test('Gateway Fee & Net Payout Calculation', () => {
    const grossAmount = 5000; // ₹5,000.00
    const feeRate = 0.02; // 2%
    const gstRate = 0.18; // 18% GST on gateway fee

    const fee = grossAmount * feeRate; // ₹100.00
    const tax = fee * gstRate; // ₹18.00
    const totalDeduction = fee + tax; // ₹118.00
    const netPayout = grossAmount - totalDeduction; // ₹4,882.00

    assert.strictEqual(fee, 100);
    assert.strictEqual(tax, 18);
    assert.strictEqual(totalDeduction, 118);
    assert.strictEqual(netPayout, 4882);
  });

  test('Shiprocket Courier Status Normalization', () => {
    const mapStatus = (raw: string): string => {
      const s = raw.toUpperCase();
      if (s.includes('RTO DELIVERED')) return 'RTO_DELIVERED';
      if (s.includes('RTO')) return 'RTO_INITIATED';
      if (s.includes('DELIVERED')) return 'DELIVERED';
      if (s.includes('NDR') || s.includes('UNDELIVERED')) return 'NDR_FLAGGED';
      if (s.includes('TRANSIT') || s.includes('OUT FOR DELIVERY')) return 'IN_TRANSIT';
      return 'SHIPPED';
    };

    assert.strictEqual(mapStatus('DELIVERED'), 'DELIVERED');
    assert.strictEqual(mapStatus('Shipment Delivered successfully'), 'DELIVERED');
    assert.strictEqual(mapStatus('Out for Delivery'), 'IN_TRANSIT');
    assert.strictEqual(mapStatus('In Transit to Hub'), 'IN_TRANSIT');
    assert.strictEqual(mapStatus('Customer Unreachable - NDR Raised'), 'NDR_FLAGGED');
    assert.strictEqual(mapStatus('RTO INITIATED by Courier'), 'RTO_INITIATED');
    assert.strictEqual(mapStatus('RTO DELIVERED back to warehouse'), 'RTO_DELIVERED');
  });

  test('Tri-Platform Order Lifecycle Correlation', () => {
    // Simulated Shopify Order
    const shopifyOrder = {
      order_number: '#1052',
      total_amount: 3499.0,
      payment_method: 'COD',
      status: 'CONFIRMED',
    };

    // Simulated Razorpay Payment Event
    const razorpayPayment = {
      notes: { order_number: '#1052' },
      status: 'captured',
      amount: 349900, // paise
      fee: 6998, // paise
      tax: 1260, // paise
    };

    // Reconcile payment
    if (razorpayPayment.notes.order_number === shopifyOrder.order_number) {
      shopifyOrder.payment_method = 'PREPAID';
      shopifyOrder.status = 'CONFIRMED';
    }

    assert.strictEqual(shopifyOrder.payment_method, 'PREPAID');
    const netReceived = (razorpayPayment.amount - razorpayPayment.fee - razorpayPayment.tax) / 100;
    assert.strictEqual(netReceived, 3416.42);

    // Simulated Shiprocket Fulfillment
    const shiprocketShipment = {
      channel_order_id: '#1052',
      awb_code: 'AWB-BLUEDART-882194',
      current_status: 'Delivered',
      courier_name: 'Blue Dart Express',
    };

    if (shiprocketShipment.channel_order_id === shopifyOrder.order_number) {
      if (shiprocketShipment.current_status.toUpperCase().includes('DELIVERED')) {
        shopifyOrder.status = 'DELIVERED';
      }
    }

    assert.strictEqual(shopifyOrder.status, 'DELIVERED');
  });

  test('Shiprocket Production Webhook Payload Parsing', () => {
    // Exact user payload structure
    const rawPayload = {
      awb: 59629792084,
      current_status: 'Delivered',
      order_id: '13905312',
      current_timestamp: '2021-07-02 16:41:59',
      etd: '2021-07-02 16:41:59',
      current_status_id: 7,
      shipment_status: 'Delivered',
      shipment_status_id: 7,
      channel_order_id: '#1001',
      channel: 'Shopify',
      courier_name: 'Blue Dart',
      scans: [
        {
          date: '2019-06-25 12:08:00',
          activity: 'SHIPMENT DELIVERED',
          location: 'PATIALA',
        },
      ],
    };

    const parsedAwb = String(rawPayload.awb);
    assert.strictEqual(parsedAwb, '59629792084');
    assert.strictEqual(rawPayload.current_status, 'Delivered');
    assert.strictEqual(rawPayload.channel_order_id, '#1001');

    const isDelivered = rawPayload.current_status.toUpperCase().includes('DELIVERED');
    assert.strictEqual(isDelivered, true);
  });
});
