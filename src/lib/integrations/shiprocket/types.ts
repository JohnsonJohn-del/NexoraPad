/**
 * NexoraPad: Shiprocket Integration TypeScript Interfaces
 */

export interface ShiprocketCredentials {
  email: string;
  password: string;
  token?: string;
  tokenExpiresAt?: number;
}

export interface ShiprocketAuthResponse {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  company_id: number;
  created_at: string;
  token: string;
}

export interface ShiprocketOrderItem {
  name: string;
  sku: string;
  units: number;
  selling_price: string | number;
  discount?: string | number;
  tax?: string | number;
  hsn?: number;
}

export interface ShiprocketCreateOrderPayload {
  order_id: string;
  order_date: string;
  pickup_location: string;
  channel_id?: string;
  comment?: string;
  billing_customer_name: string;
  billing_last_name?: string;
  billing_address: string;
  billing_city: string;
  billing_pincode: string | number;
  billing_state: string;
  billing_country: string;
  billing_email: string;
  billing_phone: string | number;
  shipping_is_billing: boolean;
  order_items: ShiprocketOrderItem[];
  payment_method: 'Prepaid' | 'COD';
  shipping_charges?: number;
  giftwrap_charges?: number;
  transaction_charges?: number;
  total_discount?: number;
  sub_total: number;
  length: number;
  breadth: number;
  height: number;
  weight: number;
}

export interface ShiprocketTrackingActivity {
  date: string;
  status: string;
  activity: string;
  location: string;
  'sr-status': string;
}

export interface ShiprocketTrackingData {
  track_status: number;
  shipment_status: number;
  shipment_track: Array<{
    id: number;
    awb_code: string;
    courier_company_id: number;
    courier_name: string;
    current_status: string;
    origin: string;
    destination: string;
    pickup_date: string;
    delivered_date: string | null;
    edd: string | null;
    scans: ShiprocketTrackingActivity[];
  }>;
  shipment_track_activities: ShiprocketTrackingActivity[];
  track_url?: string;
}

export interface ShiprocketCourierPartner {
  id: number;
  name: string;
  min_weight: number;
  rating: number;
  delivery_performance: number;
  cod: number;
}

export interface ShiprocketWebhookPayload {
  awb: string | number;
  courier_name?: string;
  current_status: string;
  current_status_id?: number;
  shipment_status?: string;
  shipment_status_id?: number;
  shipment_id?: number | string;
  order_id?: string | number;
  sr_order_id?: number;
  channel_order_id?: string;
  channel?: string;
  current_timestamp?: string;
  scans?: ShiprocketTrackingActivity[];
  etd?: string;
  delivered_date?: string;
  rto_delivered_date?: string;
}

