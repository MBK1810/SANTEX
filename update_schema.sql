-- 1. Add hospital_code to hospitals table
ALTER TABLE public.hospitals
ADD COLUMN IF NOT EXISTS hospital_code VARCHAR(20) UNIQUE;

-- Create a function to auto-generate the hospital code from the ID
CREATE OR REPLACE FUNCTION generate_hospital_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.hospital_code IS NULL THEN
    NEW.hospital_code := UPPER(SUBSTRING(NEW.id::text, 1, 8));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to execute the function before insert
DROP TRIGGER IF EXISTS set_hospital_code ON public.hospitals;
CREATE TRIGGER set_hospital_code
BEFORE INSERT ON public.hospitals
FOR EACH ROW
EXECUTE FUNCTION generate_hospital_code();

-- 2. Drop the volatile santex_id columns from all tables
ALTER TABLE public.hospitals DROP COLUMN IF EXISTS santex_id;
ALTER TABLE public.doctors DROP COLUMN IF EXISTS santex_id;
ALTER TABLE public.patients DROP COLUMN IF EXISTS santex_id;
