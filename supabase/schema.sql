-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table: hospitals
CREATE TABLE IF NOT EXISTS public.hospitals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  contact_number VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  hospital_code VARCHAR(20) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table: doctors
CREATE TABLE IF NOT EXISTS public.doctors (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255),
  hospital_id UUID REFERENCES public.hospitals(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'active',
  contact_number VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Table: patients
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  age INTEGER,
  gender VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table: reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  type VARCHAR(100),
  is_sensitive BOOLEAN DEFAULT false,
  hospital_id UUID REFERENCES public.hospitals(id) ON DELETE SET NULL,
  file_path TEXT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Table: access_requests
CREATE TABLE IF NOT EXISTS public.access_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Table: notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Timestamps Triggers function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS update_hospitals_modtime ON public.hospitals;
CREATE TRIGGER update_hospitals_modtime BEFORE UPDATE ON public.hospitals FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS update_doctors_modtime ON public.doctors;
CREATE TRIGGER update_doctors_modtime BEFORE UPDATE ON public.doctors FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS update_patients_modtime ON public.patients;
CREATE TRIGGER update_patients_modtime BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS update_reports_modtime ON public.reports;
CREATE TRIGGER update_reports_modtime BEFORE UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS update_access_requests_modtime ON public.access_requests;
CREATE TRIGGER update_access_requests_modtime BEFORE UPDATE ON public.access_requests FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS update_notifications_modtime ON public.notifications;
CREATE TRIGGER update_notifications_modtime BEFORE UPDATE ON public.notifications FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE SEQUENCE IF NOT EXISTS public.hospital_id_seq START 1001;

-- Hospital Code Trigger
CREATE OR REPLACE FUNCTION generate_hospital_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.hospital_code IS NULL THEN
    NEW.hospital_code := 'HOSP-' || nextval('public.hospital_id_seq')::text;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_hospital_code ON public.hospitals;
CREATE TRIGGER set_hospital_code
BEFORE INSERT ON public.hospitals
FOR EACH ROW
EXECUTE FUNCTION generate_hospital_code();

-- Google Authentication Mapping Trigger
-- Automatically creates a profile when a user signs in via Google for the first time.
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
DECLARE
  role VARCHAR;
  full_name VARCHAR;
BEGIN
  role := NEW.raw_user_meta_data->>'role';
  full_name := NEW.raw_user_meta_data->>'full_name';
  
  -- Fallback to Google's provided name if not set
  IF full_name IS NULL THEN
    full_name := NEW.raw_user_meta_data->>'name';
  END IF;

  IF role = 'patient' THEN
    INSERT INTO public.patients (id, full_name) VALUES (NEW.id, full_name);
  ELSIF role = 'doctor' THEN
    INSERT INTO public.doctors (id, full_name) VALUES (NEW.id, full_name);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Enable Row Level Security
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Basic Policies
DROP POLICY IF EXISTS "Allow read access to authenticated users" ON public.hospitals;
CREATE POLICY "Allow read access to authenticated users" ON public.hospitals FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Doctors can read all doctors" ON public.doctors;
CREATE POLICY "Doctors can read all doctors" ON public.doctors FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Patients can read their own profile" ON public.patients;
CREATE POLICY "Patients can read their own profile" ON public.patients FOR SELECT TO authenticated USING (
  auth.uid() = id 
  OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('doctor', 'hospital_admin', 'government_admin')
);

DROP POLICY IF EXISTS "Patients can update their own profile" ON public.patients;
CREATE POLICY "Patients can update their own profile" ON public.patients FOR UPDATE TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can read their own reports" ON public.reports;
CREATE POLICY "Users can read their own reports" ON public.reports FOR SELECT TO authenticated USING (
  -- 1. Patients can read their own reports
  auth.uid() = patient_id 
  OR 
  -- 2. Government Admin can read all reports (Read-only metadata)
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'government_admin'
  OR
  -- 3. Doctors can read non-sensitive reports natively, and sensitive reports ONLY IF they have an approved request
  (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'doctor'
    AND (
      is_sensitive = false 
      OR 
      EXISTS (SELECT 1 FROM access_requests WHERE report_id = reports.id AND doctor_id = auth.uid() AND status = 'approved')
    )
  )
  OR
  -- 4. Hospital Admin can read non-sensitive reports linked to their hospital, but CANNOT read sensitive reports at all
  (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'hospital_admin' 
    AND is_sensitive = false 
    AND (auth.jwt() -> 'user_metadata' ->> 'hospital_id') = hospital_id::text
  )
);
DROP POLICY IF EXISTS "Users can see their own requests" ON public.access_requests;
CREATE POLICY "Users can see their own requests" ON public.access_requests FOR SELECT TO authenticated USING (
  auth.uid() = patient_id 
  OR auth.uid() = doctor_id
  OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'government_admin'
);

DROP POLICY IF EXISTS "Users can view their notifications" ON public.notifications;
CREATE POLICY "Users can view their notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Storage bucket creation for medical_records
INSERT INTO storage.buckets (id, name, public) VALUES ('medical_records', 'medical_records', false) ON CONFLICT DO NOTHING;

-- Storage RLS
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
CREATE POLICY "Allow authenticated uploads" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'medical_records');
DROP POLICY IF EXISTS "Allow users to view their own records" ON storage.objects;
CREATE POLICY "Allow users to view their own records" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'medical_records'
  AND EXISTS (
    -- This automatically inherits the strict RLS rules from public.reports!
    -- If the user cannot view the report row, they cannot view the file.
    SELECT 1 FROM public.reports WHERE public.reports.file_path = storage.objects.name
  )
);

-- ==========================================
-- PRODUCTION WORKFLOW FIXES (INSERT/UPDATE/DELETE)
-- ==========================================

-- Hospitals (Govt can approve)
DROP POLICY IF EXISTS "Government can update hospitals" ON public.hospitals;
CREATE POLICY "Government can update hospitals" ON public.hospitals FOR UPDATE TO authenticated USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'government_admin');

-- Doctors (Hospital Admin can update status)
DROP POLICY IF EXISTS "Hospital Admins can update doctors" ON public.doctors;
CREATE POLICY "Hospital Admins can update doctors" ON public.doctors FOR UPDATE TO authenticated USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'hospital_admin' 
  AND (auth.jwt() -> 'user_metadata' ->> 'hospital_id') = hospital_id::text
);

-- Reports (Uploads & Deletes)
DROP POLICY IF EXISTS "Authorized users can insert reports" ON public.reports;
CREATE POLICY "Authorized users can insert reports" ON public.reports FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = patient_id OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('doctor', 'hospital_admin')
);

DROP POLICY IF EXISTS "Authorized users can update reports" ON public.reports;
CREATE POLICY "Authorized users can update reports" ON public.reports FOR UPDATE TO authenticated USING (
  auth.uid() = patient_id OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('doctor', 'hospital_admin')
);

DROP POLICY IF EXISTS "Authorized users can delete reports" ON public.reports;
CREATE POLICY "Authorized users can delete reports" ON public.reports FOR DELETE TO authenticated USING (
  auth.uid() = patient_id OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('doctor', 'hospital_admin')
);

-- Access Requests (Requests workflow)
DROP POLICY IF EXISTS "Doctors can insert requests" ON public.access_requests;
CREATE POLICY "Doctors can insert requests" ON public.access_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = doctor_id);

DROP POLICY IF EXISTS "Patients can update requests" ON public.access_requests;
CREATE POLICY "Patients can update requests" ON public.access_requests FOR UPDATE TO authenticated USING (auth.uid() = patient_id);

-- Notifications (System inserts, users read)
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Users can update their notifications" ON public.notifications;
CREATE POLICY "Users can update their notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Storage Objects (Deletions)
DROP POLICY IF EXISTS "Allow authenticated deletes" ON storage.objects;
CREATE POLICY "Allow authenticated deletes" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'medical_records');
