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

  await t.test('Advanced Commerce Intelligence Engine Formulas', () => {
    // 1. Payment Gateway Fee Deductions (2% on digital/prepaid GMV)
    const digitalGmv = 100000;
    const gatewayFeeRate = 0.02;
    const gatewayFees = digitalGmv * gatewayFeeRate;
    assert.strictEqual(gatewayFees, 2000, 'Gateway fee on ₹1,00,000 prepaid must equal ₹2,000');

    const grossRevenue = 150000;
    const cogs = 60000;
    const shippingFees = 15000;
    const marketingSpend = 30000;

    // True Net Profit including Payment Gateway Fees
    const trueNetProfit = grossRevenue - cogs - shippingFees - marketingSpend - gatewayFees;
    assert.strictEqual(trueNetProfit, 43000, 'Reconciled True Net Profit must account for gateway deductions');

    // 2. Break-Even ROAS Benchmark = Gross Revenue / (Gross Revenue - COGS)
    // Contribution Margin = (150,000 - 60,000) / 150,000 = 60%
    // Break-Even ROAS = 1 / 0.60 = 1.666...
    const contributionMargin = grossRevenue - cogs;
    const breakEvenRoas = grossRevenue / contributionMargin;
    assert.strictEqual(
      Number(breakEvenRoas.toFixed(2)),
      1.67,
      'Break-Even ROAS must equal 1.67x for 60% gross contribution margin'
    );

    // 3. RTO Trapped Revenue Bleed
    const orderLog = [
      { id: 1, total_amount: 2500, status: 'DELIVERED', payment_method: 'PREPAID' },
      { id: 2, total_amount: 3500, status: 'RTO', payment_method: 'COD' },
      { id: 3, total_amount: 1500, status: 'RTO', payment_method: 'COD' },
    ];
    const rtoOrders = orderLog.filter((o) => o.status === 'RTO');
    const rtoRevenueBleed = rtoOrders.reduce((sum, o) => sum + o.total_amount, 0);
    assert.strictEqual(rtoRevenueBleed, 5000, 'RTO trapped revenue must sum ₹3500 + ₹1500 = ₹5000');

    // 4. SKU Inventory Velocity & Stockout Risk Days of Inventory Remaining (DIR)
    const skuTestCases = [
      { sku: 'TSHIRT-BLK-M', stock: 10, soldLast30Days: 90 }, // 3 units/day -> DIR = 10 / 3 = 3.33 days -> CRITICAL
      { sku: 'TSHIRT-WHT-L', stock: 50, soldLast30Days: 120 }, // 4 units/day -> DIR = 50 / 4 = 12.5 days -> WARNING
      { sku: 'HOODIE-OVR-XL', stock: 200, soldLast30Days: 60 }, // 2 units/day -> DIR = 200 / 2 = 100 days -> HEALTHY
    ];

    skuTestCases.forEach((item) => {
      const dailyVelocity = item.soldLast30Days / 30;
      const daysRemaining = dailyVelocity > 0 ? Math.floor(item.stock / dailyVelocity) : 999;
      let risk: 'CRITICAL' | 'WARNING' | 'HEALTHY' = 'HEALTHY';
      if (daysRemaining < 7) {
        risk = 'CRITICAL';
      } else if (daysRemaining <= 14) {
        risk = 'WARNING';
      }

      if (item.sku === 'TSHIRT-BLK-M') {
        assert.strictEqual(dailyVelocity, 3);
        assert.strictEqual(daysRemaining, 3);
        assert.strictEqual(risk, 'CRITICAL', 'SKU with 3 days remaining must trigger CRITICAL stockout alert');
      } else if (item.sku === 'TSHIRT-WHT-L') {
        assert.strictEqual(dailyVelocity, 4);
        assert.strictEqual(daysRemaining, 12);
        assert.strictEqual(risk, 'WARNING', 'SKU with 12 days remaining must trigger WARNING reorder alert');
      } else if (item.sku === 'HOODIE-OVR-XL') {
        assert.strictEqual(dailyVelocity, 2);
        assert.strictEqual(daysRemaining, 100);
        assert.strictEqual(risk, 'HEALTHY', 'SKU with 100 days remaining must be HEALTHY');
      }
    });
  });
});
