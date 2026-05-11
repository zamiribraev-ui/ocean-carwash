export type AppRole = 'customer' | 'operator' | 'admin';

export type BookingStatus =
  | 'booked'
  | 'confirmed'
  | 'invite_ready'
  | 'invited'
  | 'arrived'
  | 'in_service'
  | 'completed'
  | 'no_show'
  | 'cancelled';

export interface Profile {
  id: string;
  phone: string | null;
  full_name: string | null;
  role: AppRole;
  whatsapp_service_consent: boolean;
  marketing_consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface Vehicle {
  id: string;
  customer_id: string;
  plate_number: string;
  brand: string;
  model: string;
  year: number | null;
  mileage: number;
  last_oil_change_at: string | null;
  last_service_at: string | null;
  last_detailing_at: string | null;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  timezone: string;
  queue_invite_window_minutes: number;
  fasttrack_surcharge: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WashBay {
  id: string;
  location_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface BusinessHours {
  id: string;
  location_id: string;
  weekday: number;
  open_time: string;
  close_time: string;
  slot_interval_minutes: number;
  is_closed: boolean;
}

export interface Service {
  id: string;
  location_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  service_type: 'wash' | 'service' | 'detailing' | 'addon' | string;
  duration_minutes: number;
  price: number | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  location_id: string;
  service_id: string;
  vehicle_id: string;
  wash_bay_id: string | null;
  slot_start: string;
  slot_end: string;
  status: BookingStatus;
  fasttrack_enabled: boolean;
  fasttrack_surcharge: number;
  customer_note: string | null;
  operator_note: string | null;
  invited_at: string | null;
  arrived_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
  // Joined data
  service?: Service;
  vehicle?: Vehicle;
  location?: Location;
  customer?: Profile;
}

export interface ServiceRecommendation {
  id: string;
  customer_id: string;
  vehicle_id: string;
  booking_id: string | null;
  recommendation_kind: string;
  status: 'open' | 'sent' | 'dismissed' | 'completed' | string;
  title: string;
  message: string;
  score: number;
  source: string;
  due_at: string | null;
  last_sent_at: string | null;
  created_at: string;
  updated_at?: string;
  vehicle?: Vehicle;
}

export interface NotificationTemplate {
  id: string;
  template_key: string;
  name: string;
  channel: 'whatsapp' | string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface NotificationLog {
  id: string;
  booking_id: string | null;
  customer_id: string;
  channel: string;
  status: string;
  provider_message_id: string | null;
  error_text: string | null;
  payload: Record<string, unknown>;
  requested_at: string;
  delivered_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AvailableSlot {
  slot_start: string;
  slot_end: string;
  available_bays: number;
}

export interface OperatorQueueEntry {
  booking_id: string;
  location_id: string;
  location_name: string;
  service_name: string;
  customer_id: string;
  customer_name: string | null;
  phone: string | null;
  vehicle_id: string;
  vehicle_label: string;
  slot_start: string;
  slot_end: string;
  status: BookingStatus;
  invite_ready: boolean;
  fasttrack_enabled: boolean;
  fasttrack_surcharge: number;
}
