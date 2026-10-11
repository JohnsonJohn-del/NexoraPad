import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MANDATORY_SCOPES,
  OPTIONAL_SCOPES,
  AUTHORITATIVE_VERIFIED_SCOPE_COUNT,
  AUTHORITATIVE_VERIFIED_SCOPE_HANDLES,
  validateGrantedScopes,
  getOAuthRequestedScopes,
} from '../scopes.ts';
import { validateAndSanitizeShopifyDomain } from '../../../validation/shopify.ts';

test('Shopify Scope Verification Engine Tests', async (t) => {
  await t.test('Scope Universe Reconciliation: Exactly 147 verified scopes', () => {
    assert.strictEqual(
      AUTHORITATIVE_VERIFIED_SCOPE_COUNT,
      147,
      'Authoritative scope manifest must contain exactly 147 verified scopes'
    );
    assert.strictEqual(
      AUTHORITATIVE_VERIFIED_SCOPE_HANDLES.length,
      147,
      'Scope handle array must contain 147 items'
    );
    // Verifies 139-160 range is satisfied
    assert.ok(
      AUTHORITATIVE_VERIFIED_SCOPE_COUNT >= 139 && AUTHORITATIVE_VERIFIED_SCOPE_COUNT <= 160,
      'Scope count must fall within the discussed 139–160 range'
    );
  });

  await t.test('Mandatory Operational Scopes: Exactly 20 required scopes', () => {
    assert.strictEqual(
      MANDATORY_SCOPES.length,
      20,
      'NexoraPad requires exactly 20 core operational scopes'
    );
    const mandatoryHandles = MANDATORY_SCOPES.map((s) => s.handle);
    assert.ok(mandatoryHandles.includes('read_products'), 'Must require read_products');
    assert.ok(mandatoryHandles.includes('read_orders'), 'Must require read_orders');
    assert.ok(mandatoryHandles.includes('read_inventory'), 'Must require read_inventory');
    assert.ok(mandatoryHandles.includes('read_customers'), 'Must require read_customers');
    assert.ok(mandatoryHandles.includes('read_fulfillments'), 'Must require read_fulfillments');
    assert.ok(mandatoryHandles.includes('read_analytics'), 'Must require read_analytics');
    assert.ok(mandatoryHandles.includes('read_shipping'), 'Must require read_shipping');
    assert.ok(mandatoryHandles.includes('read_returns'), 'Must require read_returns');
    assert.ok(mandatoryHandles.includes('read_discounts'), 'Must require read_discounts');
  });

  await t.test('Full Scope Coverage Pass: When all mandatory scopes are granted', () => {
    const allMandatoryHandles = MANDATORY_SCOPES.map((s) => s.handle);
    const result = validateGrantedScopes(allMandatoryHandles);

    assert.strictEqual(result.isValid, true, 'Validation must pass when all mandatory scopes are granted');
    assert.strictEqual(result.missingMandatory.length, 0, 'No mandatory scopes should be missing');
    assert.strictEqual(result.grantedMandatory.length, 20, 'All 20 mandatory scopes must be recorded');
    assert.strictEqual(result.coverageRatio, 1.0, 'Coverage ratio must be 1.0 (100%)');
  });

  await t.test('Rejection: Missing even one mandatory scope blocks connection', () => {
    // Omit read_orders from granted scopes
    const incompleteScopes = MANDATORY_SCOPES.map((s) => s.handle).filter(
      (h) => h !== 'read_orders'
    );
    const result = validateGrantedScopes(incompleteScopes);

    assert.strictEqual(result.isValid, false, 'Validation MUST FAIL if one mandatory scope is missing');
    assert.strictEqual(result.missingMandatory.length, 1);
    assert.deepStrictEqual(result.missingMandatory, ['read_orders']);
    assert.ok(result.coverageRatio < 1.0, 'Coverage ratio must reflect missing permission');
  });

  await t.test('Rejection: Peripheral extra scopes do NOT compensate for missing mandatory scopes', () => {
    // Provide 50 extra non-mandatory scopes, but omit read_inventory
    const extraScopes = [
      ...AUTHORITATIVE_VERIFIED_SCOPE_HANDLES.slice(0, 50).filter((h) => h !== 'read_inventory'),
    ];
    const result = validateGrantedScopes(extraScopes);

    assert.strictEqual(
      result.isValid,
      false,
      'Extra permissions must not bypass missing mandatory permissions'
    );
    assert.ok(
      result.missingMandatory.includes('read_inventory'),
      'read_inventory must be identified as missing'
    );
  });

  await t.test('Rejection: Count manipulation alone cannot pass validation', () => {
    // Array of 20 duplicate or non-mandatory scopes
    const spoofedScopes = Array(20).fill('read_themes');
    const result = validateGrantedScopes(spoofedScopes);

    assert.strictEqual(result.isValid, false, 'Spoofed scope count must fail validation');
    assert.strictEqual(result.missingMandatory.length, 20, 'All 20 mandatory scopes must be missing');
  });

  await t.test('Dev Store Full 147 Scopes Verification: Passes 100%', () => {
    const result = validateGrantedScopes(AUTHORITATIVE_VERIFIED_SCOPE_HANDLES);

    assert.strictEqual(result.isValid, true, '147 dev store scopes must pass validation');
    assert.strictEqual(result.missingMandatory.length, 0);
    assert.strictEqual(result.totalGranted, 147);
  });

  await t.test('OAuth Requested Scopes String contains all mandatory scopes', () => {
    const requestedStr = getOAuthRequestedScopes();
    const requestedList = requestedStr.split(',');

    for (const mandatory of MANDATORY_SCOPES) {
      assert.ok(
        requestedList.includes(mandatory.handle),
        `OAuth requested scopes must include ${mandatory.handle}`
      );
    }
  });
});

test('Domain SSRF & Input Sanitization Tests', async (t) => {
  await t.test('Rejects internal loopback addresses and ports', () => {
    assert.strictEqual(validateAndSanitizeShopifyDomain('127.0.0.1').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('localhost').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('169.254.169.254').isValid, false);
    assert.strictEqual(validateAndSanitizeShopifyDomain('mystore.myshopify.com:8080').isValid, false);
  });

  await t.test('Normalizes valid store domains and handles', () => {
    const res1 = validateAndSanitizeShopifyDomain('brand-store');
    assert.strictEqual(res1.isValid, true);
    assert.strictEqual(res1.sanitizedDomain, 'brand-store.myshopify.com');

    const res2 = validateAndSanitizeShopifyDomain('https://crmteststore-7wh6pdbr.myshopify.com/');
    assert.strictEqual(res2.isValid, true);
    assert.strictEqual(res2.sanitizedDomain, 'crmteststore-7wh6pdbr.myshopify.com');
  });
});
