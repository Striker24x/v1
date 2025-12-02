// Erweiterte Typen für alle 17 Module
export interface Document {
  id: string;
  title: string;
  type: 'invoice' | 'receipt' | 'photo' | 'report' | 'contract' | 'obd_scan';
  file_path: string;
  file_size: number;
  mime_type: string;
  customer_id?: string;
  vehicle_id?: string;
  repair_order_id?: string;
  metadata: Record<string, any>;
  tags: string[];
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Communication {
  id: string;
  customer_id: string;
  type: 'email' | 'whatsapp' | 'sms';
  subject?: string;
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
}

export interface DeliveryNote {
  id: string;
  delivery_number: string;
  supplier: string;
  delivery_date: string;
  items: DeliveryItem[];
  status: 'pending' | 'received' | 'partial' | 'completed';
  notes: string;
  created_at: string;
}

export interface DeliveryItem {
  id: string;
  part_number: string;
  description: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_price: number;
  total_price: number;
}

export interface CommercialVehicle extends Vehicle {
  vehicle_type: 'truck' | 'bus' | 'trailer';
  axle_count: number;
  max_weight: number;
  inspection_intervals: InspectionInterval[];
  tachograph_data: TachographData[];
}

export interface InspectionInterval {
  id: string;
  type: 'safety' | 'emission' | 'general';
  interval_months: number;
  last_inspection: string;
  next_inspection: string;
}

export interface TachographData {
  id: string;
  driver_name: string;
  date: string;
  driving_time: number;
  rest_time: number;
  violations: string[];
}

export interface Tire {
  id: string;
  vehicle_id: string;
  position: string;
  brand: string;
  model: string;
  size: string;
  tread_depth: number;
  condition: 'new' | 'good' | 'worn' | 'damaged';
  storage_location: string;
  purchase_date: string;
  price: number;
  notes: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  customer_id: string;
  vehicle_id: string;
  mechanic_id?: string;
  service_advisor_id: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  type: 'repair' | 'inspection' | 'maintenance' | 'consultation';
  recurring?: RecurringPattern;
  created_at: string;
}

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  end_date?: string;
  occurrences?: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  cost_price: number;
  stock_quantity: number;
  min_stock_level: number;
  supplier: string;
  barcode?: string;
  images: string[];
  specifications: Record<string, any>;
  created_at: string;
}

export interface TimeEntry {
  id: string;
  user_id: string;
  repair_order_id?: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  description: string;
  hourly_rate: number;
  total_amount: number;
  status: 'active' | 'paused' | 'completed';
  created_at: string;
}

export interface PaymentTerminal {
  id: string;
  name: string;
  type: 'card' | 'cash' | 'mixed';
  status: 'online' | 'offline' | 'maintenance';
  last_transaction: string;
  daily_total: number;
  configuration: Record<string, any>;
}

export interface Contract {
  id: string;
  customer_id: string;
  contract_number: string;
  type: 'maintenance' | 'service' | 'warranty' | 'lease';
  start_date: string;
  end_date: string;
  billing_interval: 'monthly' | 'quarterly' | 'yearly';
  amount: number;
  status: 'active' | 'expired' | 'cancelled';
  auto_renew: boolean;
  terms: string;
  created_at: string;
}

export interface OBDScan {
  id: string;
  vehicle_id: string;
  repair_order_id?: string;
  scan_date: string;
  error_codes: ErrorCode[];
  live_data: Record<string, any>;
  ai_analysis?: AIAnalysis;
  technician_notes: string;
  created_at: string;
}

export interface ErrorCode {
  code: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  system: string;
  recommended_action: string;
}

export interface AIAnalysis {
  diagnosis: string;
  confidence: number;
  recommended_repairs: string[];
  estimated_cost: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

export interface UsedPart {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  price: number;
  original_price?: number;
  images: string[];
  vehicle_compatibility: string[];
  part_number?: string;
  brand?: string;
  warranty_months?: number;
  stock_quantity: number;
  location: string;
  seller_notes: string;
  status: 'available' | 'reserved' | 'sold';
  specifications?: Record<string, any>;
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    weight?: number;
  };
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  parent_id?: string;
  icon?: string;
  description?: string;
  sort_order: number;
  is_active: boolean;
}

export interface InventoryLocation {
  id: string;
  name: string;
  description: string;
  type: 'shelf' | 'rack' | 'floor' | 'outdoor' | 'special';
  capacity: number;
  current_items: number;
  is_active: boolean;
}
export interface ShoppingCart {
  id: string;
  customer_id?: string;
  session_id: string;
  items: CartItem[];
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  product_type: 'new_part' | 'used_part';
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id?: string;
  customer_info: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  tax_amount: number;
  shipping_cost: number;
  total_amount: number;
  payment_method: 'card' | 'paypal' | 'bank_transfer' | 'cash';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: Address;
  billing_address: Address;
  notes: string;
  created_at: string;
}

export interface CustomerInfo {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_type: 'new_part' | 'used_part';
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Address {
  street: string;
  city: string;
  zip_code: string;
  country: string;
}

export interface DashboardMetrics {
  total_customers: number;
  active_repairs: number;
  pending_appointments: number;
  monthly_revenue: number;
  customer_satisfaction: number;
  parts_low_stock: number;
  overdue_payments: number;
  staff_utilization: number;
}

export interface SystemSettings {
  id: string;
  category: string;
  key: string;
  value: any;
  description: string;
  updated_at: string;
}

// Neue Typen für die implementierten Module
export interface NewPart {
  id: string;
  name: string;
  description: string;
  sku: string;
  part_number: string;
  brand: string;
  supplier: string;
  cost_price: number;
  selling_price: number;
  stock_quantity: number;
  min_stock_level: number;
  location_id: string;
  barcode?: string;
  images: string[];
  vehicle_compatibility: string[];
  tags: string[];
  is_active: boolean;
  created_at: string;
}

export interface TimeEntry {
  id: string;
  user_id: string;
  repair_order_id?: string;
  project_name?: string;
  description: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  hourly_rate: number;
  total_amount: number;
  status: 'active' | 'paused' | 'completed';
  is_billable: boolean;
  created_at: string;
}

export interface Payment {
  id: string;
  payment_number: string;
  order_id?: string;
  repair_order_id?: string;
  customer_id?: string;
  amount: number;
  currency: string;
  payment_method: 'cash' | 'card' | 'bank_transfer' | 'paypal' | 'stripe';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  transaction_id?: string;
  provider_response?: any;
  notes?: string;
  processed_at?: string;
  created_at: string;
}

export interface Delivery {
  id: string;
  delivery_number: string;
  supplier: string;
  order_reference?: string;
  status: 'pending' | 'in_transit' | 'delivered' | 'partial' | 'cancelled';
  delivery_date?: string;
  received_date?: string;
  received_by?: string;
  total_items: number;
  received_items: number;
  notes?: string;
  created_at: string;
}

export interface DeliveryItem {
  id: string;
  delivery_id: string;
  product_name: string;
  part_number?: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost?: number;
  total_cost?: number;
  condition_notes?: string;
  created_at: string;
}