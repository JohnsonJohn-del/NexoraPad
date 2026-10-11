import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { EtlTargetEntity } from '@/lib/etl/transformation-engine';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    // Fallback to admin client if service key configured for background execution
    const client = user ? supabase : createAdminClient();
    const userId = user?.id || '00000000-0000-0000-0000-000000000001';

    const body = await req.json();
    const {
      entity,
      rows,
      fileName,
      provenance = 'FILE_IMPORT',
    }: {
      entity: EtlTargetEntity;
      rows: Record<string, unknown>[];
      fileName: string;
      provenance?: string;
    } = body;

    if (!entity || !Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'Missing entity type or rows array for import' },
        { status: 400 }
      );
    }

    let insertedCount = 0;
    let updatedCount = 0;
    const errors: { row: number; error: string }[] = [];

    if (entity === 'products') {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        try {
          const sku = String(row.sku || '').trim().toUpperCase();
          const title = String(row.title || '').trim();
          const sellingPrice = Number(row.selling_price || 0);
          const costPrice = Number(row.cost_price || 0);
          const currentStock = Number(row.current_stock || 0);
          const category = String(row.category || 'General').trim();
          const reorderPoint = Number(row.reorder_point || 10);

          // Check if SKU exists
          const { data: existing } = await client
            .from('products')
            .select('id')
            .eq('sku', sku)
            .maybeSingle();

          if (existing) {
            const { error: updateErr } = await client
              .from('products')
              .update({
                title,
                selling_price: sellingPrice,
                cost_price: costPrice,
                current_stock: currentStock,
                category,
                reorder_point: reorderPoint,
                updated_at: new Date().toISOString(),
              })
              .eq('id', existing.id);

            if (updateErr) throw updateErr;
            updatedCount++;
          } else {
            const { error: insertErr } = await client.from('products').insert({
              user_id: userId,
              title,
              sku,
              selling_price: sellingPrice,
              cost_price: costPrice,
              current_stock: currentStock,
              category,
              reorder_point: reorderPoint,
            });

            if (insertErr) throw insertErr;
            insertedCount++;
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Database error';
          errors.push({ row: i + 1, error: msg });
        }
      }
    } else if (entity === 'orders') {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        try {
          const orderNumber = String(row.order_number || '').trim();
          const customerName = String(row.customer_name || 'Customer').trim();
          const totalAmount = Number(row.total_amount || 0);
          const paymentMethod = String(row.payment_method || 'PREPAID').toUpperCase();
          const status = String(row.status || 'CONFIRMED').toUpperCase();
          const customerEmail = row.customer_email ? String(row.customer_email).trim() : null;
          const customerPhone = row.customer_phone ? String(row.customer_phone).trim() : null;

          const { error: insertErr } = await client.from('orders').insert({
            user_id: userId,
            order_number: orderNumber,
            customer_name: customerName,
            total_amount: totalAmount,
            payment_method: paymentMethod,
            status,
            customer_email: customerEmail,
            customer_phone: customerPhone,
          });

          if (insertErr) throw insertErr;
          insertedCount++;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Database error';
          errors.push({ row: i + 1, error: msg });
        }
      }
    } else if (entity === 'marketing_spends') {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        try {
          const campaignName = String(row.campaign_name || '').trim();
          const platform = String(row.platform || 'OTHER').toUpperCase();
          const spendAmount = Number(row.spend_amount || 0);
          const date = String(row.date || new Date().toISOString().split('T')[0]);

          const { error: insertErr } = await client.from('marketing_spends').insert({
            user_id: userId,
            campaign_name: campaignName,
            platform,
            spend_amount: spendAmount,
            date,
          });

          if (insertErr) throw insertErr;
          insertedCount++;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Database error';
          errors.push({ row: i + 1, error: msg });
        }
      }
    } else if (entity === 'inventory_logs') {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        try {
          const sku = String(row.sku || '').trim().toUpperCase();
          const changeQty = Number(row.change_qty || 0);
          const reason = String(row.reason || 'ETL Restock').trim();

          const { data: product } = await client
            .from('products')
            .select('id, current_stock')
            .eq('sku', sku)
            .maybeSingle();

          if (!product) {
            throw new Error(`SKU "${sku}" does not exist in product catalog`);
          }

          const previousQty = product.current_stock;
          const newQty = previousQty + changeQty;

          // Update product stock
          await client
            .from('products')
            .update({ current_stock: newQty, updated_at: new Date().toISOString() })
            .eq('id', product.id);

          // Write audit log
          await client.from('inventory_logs').insert({
            user_id: userId,
            product_id: product.id,
            change_qty: changeQty,
            previous_qty: previousQty,
            new_qty: newQty,
            reason,
          });

          insertedCount++;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Database error';
          errors.push({ row: i + 1, error: msg });
        }
      }
    }

    return NextResponse.json({
      success: true,
      entity,
      fileName,
      provenance,
      totalProcessed: rows.length,
      insertedCount,
      updatedCount,
      errorsCount: errors.length,
      errors,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal ETL server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
