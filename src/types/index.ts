export interface Profile {
  id: string;
  full_name: string;
  phone?: string;
  role: 'landlord' | 'tenant';
  created_at: string;
}

export interface Property {
  id: string;
  landlord_id: string;
  name: string;
  address: string;
  monthly_rent?: number;
  status: 'vacant' | 'occupied';
  created_at: string;
}

export interface Lease {
  id: string;
  property_id: string;
  tenant_id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  invite_code: string;
  start_date: string;
  lease_end?: string;
  active: boolean;
  created_at: string;
}

export interface RentPayment {
  id: string;
  lease_id: string;
  property_id: string;
  month_label: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  payment_method?: 'cash' | 'transfer' | 'mobile_money';
  note?: string;
  paid_at?: string;
  created_at: string;
}

export interface MaintenanceLog {
  id: string;
  property_id: string;
  lease_id?: string;
  created_by: string;
  title: string;
  category: 'plumbing' | 'electrical' | 'appliance' | 'general';
  description?: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
  updated_at: string;
}
