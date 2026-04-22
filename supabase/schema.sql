-- ============================================================
-- OptiAsset — Supabase Database Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. PROFILES TABLE (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  department TEXT DEFAULT '',
  avatar TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, department)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'employee'),
    COALESCE(NEW.raw_user_meta_data->>'department', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- 2. ASSETS TABLE
-- Create sequence for auto-incrementing asset IDs
CREATE SEQUENCE IF NOT EXISTS assets_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY DEFAULT 'AST' || LPAD(nextval('assets_id_seq')::TEXT, 3, '0'),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  serial_number TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'assigned', 'maintenance', 'retired')),
  assigned_to TEXT DEFAULT NULL,
  assigned_to_id TEXT DEFAULT NULL,
  location TEXT DEFAULT '',
  purchase_date DATE DEFAULT NULL,
  warranty_expiry DATE DEFAULT NULL,
  value NUMERIC DEFAULT 0,
  vendor TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 3. EMPLOYEES TABLE
CREATE SEQUENCE IF NOT EXISTS employees_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY DEFAULT 'EMP' || LPAD(nextval('employees_id_seq')::TEXT, 3, '0'),
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  department TEXT DEFAULT '',
  role TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  join_date DATE DEFAULT CURRENT_DATE,
  assets_assigned INTEGER DEFAULT 0,
  avatar TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 4. MAINTENANCE_LOGS TABLE
CREATE SEQUENCE IF NOT EXISTS maintenance_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS maintenance_logs (
  id TEXT PRIMARY KEY DEFAULT 'MNT' || LPAD(nextval('maintenance_id_seq')::TEXT, 3, '0'),
  asset_id TEXT NOT NULL,
  asset_name TEXT DEFAULT '',
  type TEXT NOT NULL CHECK (type IN ('preventive', 'corrective', 'emergency')),
  date DATE DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed')),
  description TEXT DEFAULT '',
  cost NUMERIC DEFAULT 0,
  technician TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 5. DEPARTMENTS TABLE
CREATE SEQUENCE IF NOT EXISTS departments_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY DEFAULT 'DEPT' || LPAD(nextval('departments_id_seq')::TEXT, 3, '0'),
  name TEXT NOT NULL,
  employee_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 6. VENDORS TABLE
CREATE SEQUENCE IF NOT EXISTS vendors_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY DEFAULT 'VND' || LPAD(nextval('vendors_id_seq')::TEXT, 3, '0'),
  name TEXT NOT NULL,
  contact TEXT DEFAULT '',
  email TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 7. ISSUE_REPORTS TABLE
CREATE SEQUENCE IF NOT EXISTS issues_id_seq START WITH 100;

CREATE TABLE IF NOT EXISTS issue_reports (
  id TEXT PRIMARY KEY DEFAULT 'ISS' || LPAD(nextval('issues_id_seq')::TEXT, 3, '0'),
  asset_id TEXT NOT NULL,
  asset_name TEXT DEFAULT '',
  issue_type TEXT DEFAULT 'other' CHECK (issue_type IN ('hardware', 'software', 'network', 'performance', 'other')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  description TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'resolved', 'closed')),
  reported_by UUID REFERENCES auth.users(id),
  reported_by_name TEXT DEFAULT '',
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category);
CREATE INDEX IF NOT EXISTS idx_assets_assigned_to_id ON assets(assigned_to_id);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_asset_id ON maintenance_logs(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_logs(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_type ON maintenance_logs(type);
CREATE INDEX IF NOT EXISTS idx_issues_reported_by ON issue_reports(reported_by);
CREATE INDEX IF NOT EXISTS idx_issues_status ON issue_reports(status);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE issue_reports ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ASSETS policies
CREATE POLICY "Admins can do everything with assets"
  ON assets FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Employees can view assigned assets"
  ON assets FOR SELECT
  USING (assigned_to_id = auth.uid()::TEXT);

-- EMPLOYEES policies
CREATE POLICY "Admins can do everything with employees"
  ON employees FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- MAINTENANCE_LOGS policies
CREATE POLICY "Admins can do everything with maintenance"
  ON maintenance_logs FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- DEPARTMENTS policies
CREATE POLICY "Anyone authenticated can view departments"
  ON departments FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- VENDORS policies
CREATE POLICY "Anyone authenticated can view vendors"
  ON vendors FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- ISSUE_REPORTS policies
CREATE POLICY "Admins can do everything with issues"
  ON issue_reports FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Employees can create issues"
  ON issue_reports FOR INSERT
  WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Employees can view own issues"
  ON issue_reports FOR SELECT
  USING (reported_by = auth.uid());


-- ============================================================
-- AUTO-UPDATE updated_at TIMESTAMP
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_assets_updated_at BEFORE UPDATE ON assets FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_maintenance_updated_at BEFORE UPDATE ON maintenance_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_issues_updated_at BEFORE UPDATE ON issue_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at();
