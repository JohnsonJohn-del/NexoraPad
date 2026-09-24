import { SupabaseClient } from '@supabase/supabase-js';
import {
  Product,
  CreateProductInput,
  Order,
  CreateOrderInput,
  Shipment,
  CreateShipmentInput,
  MarketingSpend,
  CreateMarketingSpendInput,
  DashboardMetrics,
} from '@/types/commerce';

/**
 * COMMERCE OPERATIONS SERVICE LAYER
 * Direct Supabase interaction with strict multi-tenant Row Level Security (RLS).
 */

export async function fetchDashboardMetrics(
  supabase: SupabaseClient
): Promise<DashboardMetrics> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {
      grossRevenue: 0,
      cogs: 0,
      shippingFees: 0,
      marketingSpend: 0,
      trueNetProfit: 0,
      netMarginPercentage: 0,
      blendedRoas: 0,
      rtoBleedRate: 0,
      totalOrders: 0,
      activeSkus: 0,
      lowStockCount: 0,
      totalStockUnits: 0,
      hasData: false,
    };
  }

  // Run parallel fetches for non-blocking aggregation
  const [
    ordersRes,
    orderItemsRes,
    shipmentsRes,
    marketingRes,
    productsRes,
  ] = await Promise.all([
    supabase.from('orders').select('id, total_amount, status'),
    supabase.from('order_items').select('quantity, unit_cost, total_price'),
    supabase.from('shipments').select('id, shipping_fee, status'),
    supabase.from('marketing_spends').select('spend_amount'),
    supabase.from('products').select('id, current_stock, reorder_point'),
  ]);

  const orders = ordersRes.data || [];
  const orderItems = orderItemsRes.data || [];
  const shipments = shipmentsRes.data || [];
  const marketingSpends = marketingRes.data || [];
  const products = productsRes.data || [];

  const hasData =
    orders.length > 0 ||
    products.length > 0 ||
    marketingSpends.length > 0 ||
    shipments.length > 0;

  // 1. Gross Revenue (from non-cancelled orders)
  const validOrders = orders.filter((o) => o.status !== 'CANCELLED');
  const grossRevenue = validOrders.reduce(
    (acc, o) => acc + Number(o.total_amount || 0),
    0
  );

  // 2. Cost of Goods Sold (COGS)
  const cogs = orderItems.reduce(
    (acc, item) => acc + Number(item.quantity || 0) * Number(item.unit_cost || 0),
    0
  );

  // 3. Shipping & Logistics Expenses
  const shippingFees = shipments.reduce(
    (acc, s) => acc + Number(s.shipping_fee || 0),
    0
  );

  // 4. Marketing Ad Spend
  const marketingSpend = marketingSpends.reduce(
    (acc, m) => acc + Number(m.spend_amount || 0),
    0
  );

  // 5. True Net Profit
  const trueNetProfit = grossRevenue - cogs - shippingFees - marketingSpend;

  // 6. Net Profit Margin %
  const netMarginPercentage =
    grossRevenue > 0 ? (trueNetProfit / grossRevenue) * 100 : 0;

  // 7. Blended ROAS
  const blendedRoas =
    marketingSpend > 0 ? grossRevenue / marketingSpend : 0;

  // 8. RTO Bleed Rate
  const totalOrdersCount = orders.length;
  const rtoOrders = orders.filter((o) => o.status === 'RTO').length;
  const rtoBleedRate =
    totalOrdersCount > 0 ? (rtoOrders / totalOrdersCount) * 100 : 0;

  // 9. Inventory Health
  const activeSkus = products.length;
  const lowStockCount = products.filter(
    (p) => Number(p.current_stock || 0) <= Number(p.reorder_point || 5)
  ).length;
  const totalStockUnits = products.reduce(
    (acc, p) => acc + Number(p.current_stock || 0),
    0
  );

  return {
    grossRevenue,
    cogs,
    shippingFees,
    marketingSpend,
    trueNetProfit,
    netMarginPercentage,
    blendedRoas,
    rtoBleedRate,
    totalOrders: totalOrdersCount,
    activeSkus,
    lowStockCount,
    totalStockUnits,
    hasData,
  };
}

/* ------------------- PRODUCTS & INVENTORY ------------------- */

export async function fetchProducts(supabase: SupabaseClient): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  return data || [];
}

export async function createProduct(
  supabase: SupabaseClient,
  input: CreateProductInput
): Promise<{ success: boolean; data?: Product; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized user session.' };

  const { data, error } = await supabase
    .from('products')
    .insert({
      user_id: user.id,
      title: input.title.trim(),
      sku: input.sku.trim().toUpperCase(),
      category: input.category?.trim() || 'General',
      cost_price: Number(input.cost_price || 0),
      selling_price: Number(input.selling_price || 0),
      current_stock: Math.max(0, parseInt(String(input.current_stock || 0), 10)),
      reorder_point: Math.max(1, parseInt(String(input.reorder_point || 5), 10)),
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  // Log initial inventory entry
  if (data && input.current_stock > 0) {
    await supabase.from('inventory_logs').insert({
      product_id: data.id,
      user_id: user.id,
      change_qty: data.current_stock,
      previous_qty: 0,
      new_qty: data.current_stock,
      reason: 'Initial Product Stock',
    });
  }

  return { success: true, data };
}

export async function adjustInventory(
  supabase: SupabaseClient,
  productId: string,
  newStockQty: number,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized user session.' };

  // Fetch current product
  const { data: product, error: fetchErr } = await supabase
    .from('products')
    .select('current_stock')
    .eq('id', productId)
    .single();

  if (fetchErr || !product) {
    return { success: false, error: 'Product not found.' };
  }

  const prevQty = product.current_stock || 0;
  const changeQty = newStockQty - prevQty;

  const { error: updateErr } = await supabase
    .from('products')
    .update({
      current_stock: Math.max(0, newStockQty),
      updated_at: new Date().toISOString(),
    })
    .eq('id', productId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  await supabase.from('inventory_logs').insert({
    product_id: productId,
    user_id: user.id,
    change_qty: changeQty,
    previous_qty: prevQty,
    new_qty: Math.max(0, newStockQty),
    reason: reason.trim() || 'Manual Stock Adjustment',
  });

  return { success: true };
}

/* ------------------- ORDERS & TRANSACTIONS ------------------- */

export async function fetchOrders(supabase: SupabaseClient): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        product:products (*)
      ),
      shipment:shipments (*)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
  return data || [];
}

export async function createOrder(
  supabase: SupabaseClient,
  input: CreateOrderInput
): Promise<{ success: boolean; data?: Order; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized user session.' };

  if (!input.items || input.items.length === 0) {
    return { success: false, error: 'Order must contain at least one product item.' };
  }

  // Calculate total amount
  const totalAmount = input.items.reduce(
    (acc, it) => acc + Number(it.quantity) * Number(it.unit_price),
    0
  );

  // 1. Insert order
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      order_number: input.order_number.trim(),
      customer_name: input.customer_name.trim(),
      customer_email: input.customer_email?.trim() || null,
      customer_phone: input.customer_phone?.trim() || null,
      total_amount: totalAmount,
      payment_method: input.payment_method,
      status: 'CONFIRMED',
    })
    .select()
    .single();

  if (orderErr || !order) {
    return { success: false, error: orderErr?.message || 'Failed to create order.' };
  }

  // 2. Insert order items (trigger will automatically deduct stock)
  const itemsToInsert = input.items.map((it) => ({
    order_id: order.id,
    product_id: it.product_id,
    user_id: user.id,
    quantity: it.quantity,
    unit_price: it.unit_price,
    unit_cost: it.unit_cost,
    total_price: Number(it.quantity) * Number(it.unit_price),
  }));

  const { error: itemsErr } = await supabase
    .from('order_items')
    .insert(itemsToInsert);

  if (itemsErr) {
    return { success: false, error: itemsErr.message };
  }

  return { success: true, data: order };
}

/* ------------------- SHIPMENTS & LOGISTICS ------------------- */

export async function fetchShipments(supabase: SupabaseClient): Promise<Shipment[]> {
  const { data, error } = await supabase
    .from('shipments')
    .select(`
      *,
      order:orders (
        id,
        order_number,
        customer_name,
        total_amount,
        status
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching shipments:', error);
    return [];
  }
  return data || [];
}

export async function createShipment(
  supabase: SupabaseClient,
  input: CreateShipmentInput
): Promise<{ success: boolean; data?: Shipment; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized user session.' };

  const { data, error } = await supabase
    .from('shipments')
    .insert({
      order_id: input.order_id,
      user_id: user.id,
      courier: input.courier.trim(),
      tracking_awb: input.tracking_awb.trim().toUpperCase(),
      shipping_fee: Number(input.shipping_fee || 0),
      status: input.status || 'SHIPPED',
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  // Update order status to SHIPPED
  await supabase
    .from('orders')
    .update({ status: 'SHIPPED', updated_at: new Date().toISOString() })
    .eq('id', input.order_id);

  return { success: true, data };
}

/* ------------------- MARKETING SPEND ------------------- */

export async function fetchMarketingSpends(
  supabase: SupabaseClient
): Promise<MarketingSpend[]> {
  const { data, error } = await supabase
    .from('marketing_spends')
    .select('*')
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching marketing spend:', error);
    return [];
  }
  return data || [];
}

export async function createMarketingSpend(
  supabase: SupabaseClient,
  input: CreateMarketingSpendInput
): Promise<{ success: boolean; data?: MarketingSpend; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized user session.' };

  const { data, error } = await supabase
    .from('marketing_spends')
    .insert({
      user_id: user.id,
      date: input.date,
      platform: input.platform,
      campaign_name: input.campaign_name.trim(),
      spend_amount: Number(input.spend_amount || 0),
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}
