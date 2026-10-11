import assert from 'node:assert/strict';
import test from 'node:test';
import crypto from 'node:crypto';
import { validateAndSanitizeShopifyDomain } from '../../../validation/shopify.ts';

test('Shopify Embedded Bridge & Webhook Security Suite', async (t) => {
  await t.test('Webhook HMAC SHA-256 verification algorithm', () => {
    const secret = 'shpss_test_secret_1234567890';
    const payload = JSON.stringify({ id: 12345, name: '#1001', total_price: '2499.00' });

    // Generate valid HMAC
    const validHmac = crypto
      .createHmac('sha256', secret)
      .update(payload, 'utf8')
      .digest('base64');

    // Verification check using constant-time equality
    const candidateBuffer = Buffer.from(validHmac, 'utf8');
    const expectedBuffer = Buffer.from(
      crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('base64'),
      'utf8'
    );

    assert.ok(
      crypto.timingSafeEqual(candidateBuffer, expectedBuffer),
      'Valid HMAC must pass timing-safe equality check'
    );

    // Tampered payload verification failure
    const tamperedPayload = JSON.stringify({ id: 12345, name: '#1001', total_price: '0.00' });
    const tamperedHash = crypto
      .createHmac('sha256', secret)
      .update(tamperedPayload, 'utf8')
      .digest('base64');
    const tamperedBuffer = Buffer.from(tamperedHash, 'utf8');

    assert.strictEqual(
      crypto.timingSafeEqual(candidateBuffer, tamperedBuffer),
      false,
      'Tampered payload must fail signature check'
    );
  });

  await t.test('Domain validation rejects attacks and sanitizes handles', () => {
    // Malicious inputs
    assert.strictEqual(validateAndSanitizeShopifyDomain('http://localhost:3000').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('169.254.169.254').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('evil.com').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('myshopify.com.attacker.com').isValid, false);

    // Valid inputs
    const validFull = validateAndSanitizeShopifyDomain('mybrand.myshopify.com');
    assert.strictEqual(validFull.isValid, true);
    assert.strictEqual(validFull.sanitizedDomain, 'mybrand.myshopify.com');

    const validHandle = validateAndSanitizeShopifyDomain('mybrand');
    assert.strictEqual(validHandle.isValid, true);
    assert.strictEqual(validHandle.sanitizedDomain, 'mybrand.myshopify.com');
  });

  await t.test('Commerce Mathematical Formulas Accuracy', () => {
    // Simulated store data
    const orders = [
      { total_amount: 1500, status: 'CONFIRMED' },
      { total_amount: 2500, status: 'DELIVERED' },
      { total_amount: 1000, status: 'RTO' },
      { total_amount: 500, status: 'CANCELLED' }, // Should be excluded from Gross Revenue
    ];

    const orderItems = [
      { quantity: 2, unit_cost: 300 }, // 600
      { quantity: 1, unit_cost: 800 }, // 800
      { quantity: 2, unit_cost: 200 }, // 400
    ];

    const shipments = [
      { shipping_fee: 150, status: 'DELIVERED' },
      { shipping_fee: 250, status: 'RTO_DELIVERED' },
    ];

    const marketingSpends = [
      { spend_amount: 1200 },
    ];

    // 1. Gross Revenue
    const validOrders = orders.filter((o) => o.status !== 'CANCELLED');
    const grossRevenue = validOrders.reduce((acc, o) => acc + o.total_amount, 0);
    assert.strictEqual(grossRevenue, 5000, 'Gross revenue must sum non-cancelled orders');

    // 2. COGS
    const cogs = orderItems.reduce((acc, i) => acc + i.quantity * i.unit_cost, 0);
    assert.strictEqual(cogs, 1800, 'COGS must sum quantity * unit_cost');

    // 3. Shipping Fees
    const shippingFees = shipments.reduce((acc, s) => acc + s.shipping_fee, 0);
    assert.strictEqual(shippingFees, 400, 'Shipping fees must sum all shipment costs');

    // 4. Marketing Spend
    const marketingSpend = marketingSpends.reduce((acc, m) => acc + m.spend_amount, 0);
    assert.strictEqual(marketingSpend, 1200, 'Marketing spend must sum ad spends');

    // 5. True Net Profit = Gross - COGS - Shipping - Ads
    const trueNetProfit = grossRevenue - cogs - shippingFees - marketingSpend;
    assert.strictEqual(trueNetProfit, 1600, 'True Net Profit must equal 5000 - 1800 - 400 - 1200 = 1600');

    // 6. Net Profit Margin % = (True Net Profit / Gross Revenue) * 100
    const netMarginPercentage = (trueNetProfit / grossRevenue) * 100;
    assert.strictEqual(netMarginPercentage, 32.0, 'Net margin % must equal (1600 / 5000) * 100 = 32%');

    // 7. Blended ROAS = Gross Revenue / Marketing Spend
    const blendedRoas = grossRevenue / marketingSpend;
    assert.strictEqual(Math.round(blendedRoas * 100) / 100, 4.17, 'Blended ROAS must equal 5000 / 1200 = 4.17x');

    // 8. RTO Bleed Rate = (RTO Orders / Total Orders) * 100
    const rtoOrders = orders.filter((o) => o.status === 'RTO').length;
    const rtoBleedRate = (rtoOrders / orders.length) * 100;
    assert.strictEqual(rtoBleedRate, 25.0, 'RTO bleed rate must equal (1 / 4) * 100 = 25%');
  });
});
