export type UserRole = 'admin' | 'client'

export interface Profile {
  id: string
  user_id: string
  name: string
  email: string
  phone: string
  role: UserRole
  avatar_url?: string
  terms_accepted: boolean
  terms_accepted_at?: string
  created_at: string
  updated_at: string
}

export interface Service {
  id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  image_url?: string
  active: boolean
  created_at: string
  updated_at: string
}

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'

export interface Appointment {
  id: string
  client_id: string
  service_id: string
  professional_id: string
  date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  notes?: string
  cancellation_reason?: string
  cancelled_at?: string
  created_at: string
  updated_at: string
  service?: Service
  client?: Profile
}

export interface BusinessHours {
  id: string
  day_of_week: number
  open_time: string
  close_time: string
  lunch_start?: string
  lunch_end?: string
  is_open: boolean
}

export interface BlockedDate {
  id: string
  date: string
  start_time?: string
  end_time?: string
  reason: string
  is_all_day: boolean
  created_at: string
}

export interface GalleryImage {
  id: string
  url: string
  alt?: string
  category?: string
  created_at: string
}

export interface Review {
  id: string
  client_id: string
  appointment_id: string
  rating: number
  comment?: string
  approved: boolean
  created_at: string
  client?: Profile
}

export interface NotificationLog {
  id: string
  appointment_id: string
  type: 'reminder' | 'cancellation' | 'reschedule' | 'confirmation'
  channel: 'whatsapp' | 'email'
  status: 'sent' | 'failed'
  sent_at: string
  error?: string
}

export interface AppointmentWithService extends Appointment {
  service: Service
  client: Profile
}

export interface TimeSlot {
  time: string
  available: boolean
}

export interface DashboardStats {
  total_appointments_today: number
  total_revenue_today: number
  total_revenue_month: number
  total_clients: number
  upcoming_appointments: number
  cancelled_appointments: number
}
