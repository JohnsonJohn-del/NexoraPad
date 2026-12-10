import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import * as XLSX from 'xlsx';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get('entity') || 'products';
    const format = searchParams.get('format') || 'csv'; // 'csv' or 'xlsx'

    if (!['products', 'orders', 'marketing_spends'].includes(entity)) {
      return NextResponse.json({ error: 'Invalid export entity specified.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized export request.' }, { status: 401 });
    }
    const client = supabase;

    let data: Record<string, unknown>[] = [];
    let fileName = `export-${entity}-${new Date().toISOString().split('T')[0]}`;

    if (entity === 'products') {
      const { data: products, error } = await client
        .from('products')
        .select('title, sku, category, selling_price, cost_price, current_stock, reorder_point')
        .order('created_at', { ascending: false });
      if (error) throw error;
      data = products || [];
    } else if (entity === 'orders') {
      const { data: orders, error } = await client
        .from('orders')
        .select('order_number, customer_name, total_amount, payment_method, status, customer_email, customer_phone, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      data = orders || [];
    } else if (entity === 'marketing_spends') {
      const { data: spends, error } = await client
        .from('marketing_spends')
        .select('campaign_name, platform, spend_amount, date')
        .order('date', { ascending: false });
      if (error) throw error;
      data = spends || [];
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, entity.toUpperCase());

    if (format === 'xlsx') {
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      return new Response(excelBuffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${fileName}.xlsx"`,
        },
      });
    } else {
      const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
      return new Response(csvOutput, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fileName}.csv"`,
        },
      });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Export failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
