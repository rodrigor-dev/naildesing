-- NailFlow Database Schema
-- Migration 00001: Initial Schema

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  avatar_url TEXT,
  terms_accepted BOOLEAN DEFAULT FALSE,
  terms_accepted_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  image_url TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- 3. APPOINTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES public.services(id) ON DELETE RESTRICT NOT NULL,
  professional_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')),
  notes TEXT,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- 4. BUSINESS HOURS TABLE
CREATE TABLE IF NOT EXISTS public.business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  lunch_start TIME,
  lunch_end TIME,
  is_open BOOLEAN DEFAULT TRUE,
  UNIQUE(day_of_week)
);

ALTER TABLE public.business_hours ENABLE ROW LEVEL SECURITY;

-- 5. BLOCKED DATES TABLE
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  reason TEXT NOT NULL,
  is_all_day BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;

-- 6. GALLERY TABLE
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT NOT NULL,
  alt TEXT,
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- 7. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(appointment_id)
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 8. NOTIFICATION LOG TABLE
CREATE TABLE IF NOT EXISTS public.notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('reminder', 'cancellation', 'reschedule', 'confirmation')),
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'email')),
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  error TEXT
);

ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_appointments_client_id ON public.appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date_status ON public.appointments(date, status);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_services_active ON public.services(active);

-- AUTO-UPDATE UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS POLICIES

-- Profiles: user can read/update own profile, admin can read all
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Services: public read, admin write
CREATE POLICY "Anyone can view active services"
  ON public.services FOR SELECT
  USING (active = TRUE OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admin can manage services"
  ON public.services FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Appointments: client sees own, admin sees all
CREATE POLICY "Clients can view own appointments"
  ON public.appointments FOR SELECT
  USING (client_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()) OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Clients can create appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (client_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Clients can update own appointments"
  ON public.appointments FOR UPDATE
  USING (client_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin can manage appointments"
  ON public.appointments FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Business hours: public read, admin write
CREATE POLICY "Anyone can view business hours"
  ON public.business_hours FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin can manage business hours"
  ON public.business_hours FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Blocked dates: public read, admin write
CREATE POLICY "Anyone can view blocked dates"
  ON public.blocked_dates FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin can manage blocked dates"
  ON public.blocked_dates FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Gallery: public read, admin write
CREATE POLICY "Anyone can view gallery"
  ON public.gallery FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin can manage gallery"
  ON public.gallery FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Reviews: anyone can read approved, client can create own, admin can manage
CREATE POLICY "Anyone can view approved reviews"
  ON public.reviews FOR SELECT
  USING (approved = TRUE OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Clients can create reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (client_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin can manage reviews"
  ON public.reviews FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- Notification log: admin only
CREATE POLICY "Admin can view notification log"
  ON public.notification_log FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admin can manage notification log"
  ON public.notification_log FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- AUTO-CREATE PROFILE ON USER SIGNUP (for OAuth users)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name, email, role, terms_accepted)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.raw_user_meta_data ->> 'full_name', 'Usuário'),
    NEW.email,
    'client',
    FALSE
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- DEFAULT BUSINESS HOURS (Seg-Sex 9h-18h, Sáb 9h-13h)
INSERT INTO public.business_hours (day_of_week, open_time, close_time, lunch_start, lunch_end, is_open) VALUES
  (0, '09:00', '13:00', NULL, NULL, FALSE),  -- Domingo: fechado
  (1, '09:00', '18:00', '12:00', '13:00', TRUE),  -- Segunda
  (2, '09:00', '18:00', '12:00', '13:00', TRUE),  -- Terça
  (3, '09:00', '18:00', '12:00', '13:00', TRUE),  -- Quarta
  (4, '09:00', '18:00', '12:00', '13:00', TRUE),  -- Quinta
  (5, '09:00', '18:00', '12:00', '13:00', TRUE),  -- Sexta
  (6, '09:00', '13:00', NULL, NULL, TRUE)   -- Sábado
ON CONFLICT (day_of_week) DO NOTHING;
