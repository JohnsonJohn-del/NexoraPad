import * as XLSX from 'xlsx';

export type EtlTargetEntity = 'products' | 'orders' | 'marketing_spends' | 'inventory_logs';

export interface EtlFieldDefinition {
  key: string;
  label: string;
  required: boolean;
  type: 'string' | 'number' | 'date' | 'enum';
  allowedValues?: string[];
  description: string;
}

export const ETL_ENTITY_DEFINITIONS: Record<
  EtlTargetEntity,
  {
    label: string;
    description: string;
    fields: EtlFieldDefinition[];
  }
> = {
  products: {
    label: 'Products & Catalogue',
    description: 'Master SKU catalogue with cost of goods (COGS), selling prices, and initial stock quantities.',
    fields: [
      { key: 'title', label: 'Product Title', required: true, type: 'string', description: 'Name of the product' },
      { key: 'sku', label: 'SKU / Barcode', required: true, type: 'string', description: 'Unique Stock Keeping Unit identifier' },
      { key: 'selling_price', label: 'Selling Price (₹)', required: true, type: 'number', description: 'Retail price offered to customers' },
      { key: 'cost_price', label: 'Unit Cost / COGS (₹)', required: false, type: 'number', description: 'Procurement / manufacturing unit cost' },
      { key: 'current_stock', label: 'Current Stock Qty', required: false, type: 'number', description: 'On-hand physical stock quantity' },
      { key: 'category', label: 'Product Category', required: false, type: 'string', description: 'Merchandise category (e.g. Apparel, Beauty)' },
      { key: 'reorder_point', label: 'Reorder Threshold', required: false, type: 'number', description: 'Low stock reorder warning quantity' },
    ],
  },
  orders: {
    label: 'Customer Orders',
    description: 'Transaction orders with gross sale totals, payment methods, and fulfillment states.',
    fields: [
      { key: 'order_number', label: 'Order Number', required: true, type: 'string', description: 'Unique order identifier (e.g. #1001)' },
      { key: 'customer_name', label: 'Customer Name', required: true, type: 'string', description: 'Buyer full name' },
      { key: 'total_amount', label: 'Total Amount (₹)', required: true, type: 'number', description: 'Gross invoice transaction amount' },
      {
        key: 'payment_method',
        label: 'Payment Method',
        required: true,
        type: 'enum',
        allowedValues: ['COD', 'PREPAID', 'UPI', 'CARD'],
        description: 'Payment settlement channel',
      },
      {
        key: 'status',
        label: 'Order Status',
        required: false,
        type: 'enum',
        allowedValues: ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RTO'],
        description: 'Current order lifecycle state',
      },
      { key: 'customer_email', label: 'Customer Email', required: false, type: 'string', description: 'Customer email address' },
      { key: 'customer_phone', label: 'Customer Phone', required: false, type: 'string', description: 'Customer mobile number' },
    ],
  },
  marketing_spends: {
    label: 'Marketing Ad Spend',
    description: 'Paid advertising campaign expenditures for blended ROAS and ad efficiency calculations.',
    fields: [
      { key: 'campaign_name', label: 'Campaign Name', required: true, type: 'string', description: 'Name of the ad campaign' },
      {
        key: 'platform',
        label: 'Ad Platform',
        required: true,
        type: 'enum',
        allowedValues: ['META', 'GOOGLE', 'INFLUENCER', 'OTHER'],
        description: 'Advertising network',
      },
      { key: 'spend_amount', label: 'Spend Amount (₹)', required: true, type: 'number', description: 'Total currency expenditure' },
      { key: 'date', label: 'Spend Date', required: true, type: 'date', description: 'Calendar date of the ad run' },
    ],
  },
  inventory_logs: {
    label: 'Inventory Stock Movements',
    description: 'Batch adjustments, physical count reconciliation, and supplier receiving restocks.',
    fields: [
      { key: 'sku', label: 'Product SKU', required: true, type: 'string', description: 'Matching product SKU' },
      { key: 'change_qty', label: 'Quantity Change (+/-)', required: true, type: 'number', description: 'Stock delta (e.g. +50 for restock, -2 for shrinkage)' },
      { key: 'reason', label: 'Adjustment Reason', required: true, type: 'string', description: 'Audit explanation (e.g. Restock, Cycle Count)' },
    ],
  },
};

export interface ParsedWorkbook {
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  sampleRows: Record<string, unknown>[];
  totalRows: number;
}

/**
 * Inspects a CSV or Excel buffer and extracts workbook metadata
 */
export function inspectSpreadsheetBuffer(buffer: ArrayBuffer | Uint8Array): ParsedWorkbook {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetNames = workbook.SheetNames;
  const activeSheet = sheetNames[0] || 'Sheet1';
  const worksheet = workbook.Sheets[activeSheet];

  if (!worksheet) {
    return {
      sheetNames: [],
      activeSheet: '',
      headers: [],
      sampleRows: [],
      totalRows: 0,
    };
  }

  const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  const headers = rawJson.length > 0 ? Object.keys(rawJson[0]) : [];

  return {
    sheetNames,
    activeSheet,
    headers,
    sampleRows: rawJson.slice(0, 10),
    totalRows: rawJson.length,
  };
}

/**
 * Reads all rows from a specific sheet in a workbook
 */
export function getSheetRows(buffer: ArrayBuffer | Uint8Array, sheetName: string): Record<string, unknown>[] {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) return [];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
}

/**
 * Smart automatic column mapper guessing destination keys from header labels
 */
export function autoSuggestMappings(
  detectedHeaders: string[],
  entity: EtlTargetEntity
): Record<string, string> {
  const definitions = ETL_ENTITY_DEFINITIONS[entity].fields;
  const mappings: Record<string, string> = {};

  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const field of definitions) {
    const fieldKeyClean = clean(field.key);
    const fieldLabelClean = clean(field.label);

    const match = detectedHeaders.find((h) => {
      const hClean = clean(h);
      if (hClean === fieldKeyClean || hClean === fieldLabelClean) return true;
      if (field.key === 'title' && (hClean.includes('name') || hClean.includes('product') || hClean.includes('title'))) return true;
      if (field.key === 'sku' && (hClean.includes('sku') || hClean.includes('code') || hClean.includes('barcode'))) return true;
      if (field.key === 'selling_price' && (hClean.includes('price') || hClean.includes('mrp') || hClean.includes('selling'))) return true;
      if (field.key === 'cost_price' && (hClean.includes('cost') || hClean.includes('cogs') || hClean.includes('buy'))) return true;
      if (field.key === 'current_stock' && (hClean.includes('stock') || hClean.includes('qty') || hClean.includes('quantity') || hClean.includes('inventory'))) return true;
      if (field.key === 'order_number' && (hClean.includes('order') || hClean.includes('invoice') || hClean.includes('id'))) return true;
      if (field.key === 'customer_name' && (hClean.includes('customer') || hClean.includes('buyer') || hClean.includes('client'))) return true;
      if (field.key === 'total_amount' && (hClean.includes('total') || hClean.includes('amount') || hClean.includes('grand'))) return true;
      if (field.key === 'payment_method' && (hClean.includes('payment') || hClean.includes('method') || hClean.includes('mode'))) return true;
      if (field.key === 'campaign_name' && (hClean.includes('campaign') || hClean.includes('ad') || hClean.includes('set'))) return true;
      if (field.key === 'spend_amount' && (hClean.includes('spend') || hClean.includes('cost') || hClean.includes('budget'))) return true;
      if (field.key === 'platform' && (hClean.includes('platform') || hClean.includes('channel') || hClean.includes('network'))) return true;
      if (field.key === 'date' && (hClean.includes('date') || hClean.includes('day'))) return true;
      return false;
    });

    if (match) {
      mappings[field.key] = match;
    }
  }

  return mappings;
}

export interface RowValidationResult {
  rowIndex: number;
  isValid: boolean;
  transformed: Record<string, unknown>;
  errors: string[];
}

export interface EtlTransformationResult {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  results: RowValidationResult[];
}

/**
 * Normalizes raw string/number values into target entity data types
 */
export function transformAndValidateRow(
  rawRow: Record<string, unknown>,
  mappings: Record<string, string>,
  entity: EtlTargetEntity,
  rowIndex: number,
  seenUniqueKeys: Set<string>
): RowValidationResult {
  const fields = ETL_ENTITY_DEFINITIONS[entity].fields;
  const transformed: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const def of fields) {
    const sourceColumn = mappings[def.key];
    const rawVal = sourceColumn ? rawRow[sourceColumn] : undefined;

    if (def.required && (rawVal === undefined || rawVal === null || String(rawVal).trim() === '')) {
      errors.push(`Missing required field: ${def.label} (mapped from column "${sourceColumn || 'unmapped'}")`);
      continue;
    }

    if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') {
      transformed[def.key] = def.type === 'number' ? 0 : '';
      continue;
    }

    if (def.type === 'number') {
      const cleanNum = String(rawVal).replace(/[₹$,\s]/g, '');
      const num = Number(cleanNum);
      if (isNaN(num)) {
        errors.push(`Invalid number for ${def.label}: "${rawVal}"`);
      } else {
        transformed[def.key] = num;
      }
    } else if (def.type === 'date') {
      let isoDate: string | null = null;
      if (rawVal instanceof Date) {
        isoDate = rawVal.toISOString().split('T')[0];
      } else {
        const parsed = new Date(String(rawVal));
        if (!isNaN(parsed.getTime())) {
          isoDate = parsed.toISOString().split('T')[0];
        } else {
          errors.push(`Invalid date format for ${def.label}: "${rawVal}"`);
        }
      }
      if (isoDate) transformed[def.key] = isoDate;
    } else if (def.type === 'enum' && def.allowedValues) {
      const upper = String(rawVal).trim().toUpperCase();
      let matchedVal = def.allowedValues.find((v) => v === upper);

      // Conversions for colloquial aliases
      if (!matchedVal) {
        if (def.key === 'payment_method') {
          if (upper.includes('COD') || upper.includes('CASH')) matchedVal = 'COD';
          else if (upper.includes('UPI')) matchedVal = 'UPI';
          else if (upper.includes('CARD') || upper.includes('CREDIT') || upper.includes('DEBIT')) matchedVal = 'CARD';
          else matchedVal = 'PREPAID';
        } else if (def.key === 'platform') {
          if (upper.includes('META') || upper.includes('FB') || upper.includes('INSTA')) matchedVal = 'META';
          else if (upper.includes('GOOGLE') || upper.includes('YOUTUBE')) matchedVal = 'GOOGLE';
          else if (upper.includes('INFLUENCER') || upper.includes('CREATOR')) matchedVal = 'INFLUENCER';
          else matchedVal = 'OTHER';
        } else if (def.key === 'status') {
          if (upper.includes('DELIVERED')) matchedVal = 'DELIVERED';
          else if (upper.includes('RTO') || upper.includes('RETURN')) matchedVal = 'RTO';
          else if (upper.includes('CANCEL')) matchedVal = 'CANCELLED';
          else if (upper.includes('SHIP')) matchedVal = 'SHIPPED';
          else matchedVal = 'CONFIRMED';
        }
      }

      if (matchedVal) {
        transformed[def.key] = matchedVal;
      } else {
        errors.push(`Invalid value for ${def.label}: "${rawVal}". Allowed: ${def.allowedValues.join(', ')}`);
      }
    } else {
      transformed[def.key] = String(rawVal).trim();
    }
  }

  // Deduplication check
  let uniqueKey = '';
  if (entity === 'products' && transformed.sku) {
    uniqueKey = `sku:${String(transformed.sku).toUpperCase()}`;
  } else if (entity === 'orders' && transformed.order_number) {
    uniqueKey = `order:${String(transformed.order_number).toUpperCase()}`;
  }

  if (uniqueKey) {
    if (seenUniqueKeys.has(uniqueKey)) {
      errors.push(`Duplicate identifier detected within file: ${uniqueKey}`);
    } else {
      seenUniqueKeys.add(uniqueKey);
    }
  }

  return {
    rowIndex,
    isValid: errors.length === 0,
    transformed,
    errors,
  };
}

/**
 * Validates full spreadsheet rows against entity definitions
 */
export function validateFullSpreadsheet(
  rows: Record<string, unknown>[],
  mappings: Record<string, string>,
  entity: EtlTargetEntity
): EtlTransformationResult {
  const seenUniqueKeys = new Set<string>();
  const results: RowValidationResult[] = [];
  let validRows = 0;
  let invalidRows = 0;
  let duplicateRows = 0;

  rows.forEach((row, index) => {
    const res = transformAndValidateRow(row, mappings, entity, index + 1, seenUniqueKeys);
    if (res.isValid) {
      validRows++;
    } else {
      invalidRows++;
      if (res.errors.some((e) => e.includes('Duplicate identifier'))) {
        duplicateRows++;
      }
    }
    results.push(res);
  });

  return {
    totalRows: rows.length,
    validRows,
    invalidRows,
    duplicateRows,
    results,
  };
}
