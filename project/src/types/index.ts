export interface User {
  id: string;
  email: string;
  role: 'admin' | 'mechanic' | 'service_advisor' | 'customer';
  first_name: string;
  last_name: string;
  phone?: string;
  customer_id?: string; // Nur für Customer-Accounts
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  customer_number: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address: string;
  city: string;
  zip_code: string;
  created_at: string;
  updated_at: string;
  vehicles?: Vehicle[];
}

export interface Vehicle {
  id: string;
  customer_id: string;
  license_plate: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  color?: string;
  mileage: number;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  repair_orders?: RepairOrder[];
}

export interface RepairOrder {
  id: string;
  order_number: string;
  customer_id: string;
  vehicle_id: string;
  assigned_mechanic_id?: string;
  service_advisor_id: string;
  status: 'pending' | 'in_progress' | 'waiting_parts' | 'completed' | 'delivered';
  description: string;
  estimated_completion?: string;
  actual_completion?: string;
  total_amount?: number;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  vehicle?: Vehicle;
  assigned_mechanic?: User;
  service_advisor?: User;
  work_items?: WorkItem[];
}

export interface WorkItem {
  id: string;
  repair_order_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  is_service: boolean;
  created_at: string;
}

export interface Feedback {
  id: string;
  repair_order_id: string;
  customer_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  repair_order?: RepairOrder;
  customer?: Customer;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

export interface DatabaseError {
  message: string;
  details?: string;
}