-- ============================================================
-- OptiAsset — Seed Data
-- Run this AFTER schema.sql in Supabase SQL Editor
-- This mirrors the frontend's mockData.ts exactly
-- ============================================================

-- DEPARTMENTS
INSERT INTO departments (id, name, employee_count) VALUES
  ('DEPT001', 'Engineering', 4),
  ('DEPT002', 'Design', 2),
  ('DEPT003', 'Product', 1),
  ('DEPT004', 'Marketing', 1),
  ('DEPT005', 'HR', 1),
  ('DEPT006', 'Finance', 1),
  ('DEPT007', 'IT', 1),
  ('DEPT008', 'Sales', 1)
ON CONFLICT (id) DO NOTHING;

-- VENDORS
INSERT INTO vendors (id, name, contact, email) VALUES
  ('VND001', 'Apple India', '+91 1800-123-4567', 'business@apple.in'),
  ('VND002', 'Dell Technologies', '+91 1800-425-4000', 'sales@dell.co.in'),
  ('VND003', 'HP Inc.', '+91 1800-108-4747', 'support@hp.co.in'),
  ('VND004', 'Lenovo India', '+91 1800-419-7555', 'business@lenovo.in'),
  ('VND005', 'Logitech', '+91 1800-258-6478', 'sales@logitech.com'),
  ('VND006', 'Cisco Systems', '+91 1800-102-4567', 'india@cisco.com')
ON CONFLICT (id) DO NOTHING;

-- EMPLOYEES
INSERT INTO employees (id, name, email, department, role, status, join_date, assets_assigned) VALUES
  ('EMP001', 'Rohan Mehta', 'rohan.mehta@optiasset.com', 'Engineering', 'Senior Developer', 'active', '2022-06-15', 3),
  ('EMP002', 'Vikram Singh', 'vikram.singh@optiasset.com', 'Engineering', 'DevOps Engineer', 'active', '2023-01-10', 2),
  ('EMP003', 'Priya Sharma', 'priya.sharma@optiasset.com', 'Design', 'UI/UX Designer', 'active', '2023-03-20', 2),
  ('EMP004', 'Ananya Iyer', 'ananya.iyer@optiasset.com', 'Product', 'Product Manager', 'active', '2022-11-08', 2),
  ('EMP005', 'Deepika Nair', 'deepika.nair@optiasset.com', 'Marketing', 'Marketing Lead', 'active', '2023-07-01', 1),
  ('EMP006', 'Arjun Patel', 'arjun.patel@optiasset.com', 'Engineering', 'Frontend Developer', 'active', '2024-01-15', 1),
  ('EMP007', 'Kavitha Reddy', 'kavitha.reddy@optiasset.com', 'HR', 'HR Manager', 'active', '2021-09-01', 1),
  ('EMP008', 'Suresh Kumar', 'suresh.kumar@optiasset.com', 'Finance', 'Financial Analyst', 'inactive', '2020-05-20', 0),
  ('EMP009', 'Megha Joshi', 'megha.joshi@optiasset.com', 'Design', 'Graphic Designer', 'active', '2024-02-01', 1),
  ('EMP010', 'Rajesh Venkatesh', 'rajesh.v@optiasset.com', 'IT', 'System Administrator', 'active', '2022-04-10', 2),
  ('EMP011', 'Neha Gupta', 'neha.gupta@optiasset.com', 'Sales', 'Sales Executive', 'active', '2023-09-15', 1),
  ('EMP012', 'Amit Chauhan', 'amit.chauhan@optiasset.com', 'Engineering', 'QA Engineer', 'active', '2023-05-20', 1)
ON CONFLICT (id) DO NOTHING;

-- ASSETS
INSERT INTO assets (id, name, category, serial_number, status, assigned_to, assigned_to_id, location, purchase_date, warranty_expiry, value, vendor) VALUES
  ('AST001', 'MacBook Pro 16"', 'Laptops', 'MBP-2024-001', 'assigned', 'Priya Sharma', 'EMP003', 'HQ - Floor 3', '2024-01-15', '2027-01-15', 249900, 'Apple India'),
  ('AST002', 'Dell UltraSharp 27"', 'Monitors', 'DU27-2024-012', 'assigned', 'Rohan Mehta', 'EMP001', 'HQ - Floor 2', '2024-02-10', '2027-02-10', 45000, 'Dell Technologies'),
  ('AST003', 'HP LaserJet Pro', 'Printers', 'HPLJ-2023-045', 'active', NULL, NULL, 'HQ - Floor 1', '2023-06-20', '2026-06-20', 32000, 'HP Inc.'),
  ('AST004', 'ThinkPad X1 Carbon', 'Laptops', 'TPX1-2024-008', 'maintenance', 'Ananya Iyer', 'EMP004', 'Service Center', '2024-03-05', '2027-03-05', 189000, 'Lenovo India'),
  ('AST005', 'Logitech MX Master 3S', 'Peripherals', 'LMX-2024-020', 'assigned', 'Vikram Singh', 'EMP002', 'HQ - Floor 2', '2024-04-01', '2026-04-01', 8500, 'Logitech'),
  ('AST006', 'iPhone 15 Pro', 'Mobile Devices', 'IPH15-2024-003', 'assigned', 'Priya Sharma', 'EMP003', 'HQ - Floor 3', '2024-01-20', '2025-01-20', 134900, 'Apple India'),
  ('AST007', 'Cisco IP Phone 8845', 'Telephony', 'CIP-2023-100', 'retired', NULL, NULL, 'Warehouse', '2021-03-15', '2024-03-15', 22000, 'Cisco Systems'),
  ('AST008', 'Samsung Galaxy Tab S9', 'Tablets', 'SGT-2024-015', 'active', NULL, NULL, 'HQ - Floor 1', '2024-05-10', '2026-05-10', 74999, 'Samsung India'),
  ('AST009', 'Dell PowerEdge R740', 'Servers', 'DPE-2023-002', 'active', NULL, NULL, 'Data Center', '2023-08-01', '2026-08-01', 450000, 'Dell Technologies'),
  ('AST010', 'APC Smart-UPS 3000', 'Power', 'APC-2023-008', 'maintenance', NULL, NULL, 'Data Center', '2023-04-12', '2026-04-12', 85000, 'APC by Schneider'),
  ('AST011', 'MacBook Air M3', 'Laptops', 'MBA-2024-022', 'assigned', 'Deepika Nair', 'EMP005', 'HQ - Floor 2', '2024-06-01', '2027-06-01', 114900, 'Apple India'),
  ('AST012', 'Ergotron Sit-Stand Desk', 'Furniture', 'ERG-2024-010', 'assigned', 'Rohan Mehta', 'EMP001', 'HQ - Floor 2', '2024-02-15', '2029-02-15', 62000, 'Ergotron'),
  ('AST013', 'Canon EOS R5', 'Camera', 'CAN-2024-001', 'active', NULL, NULL, 'Equipment Room', '2024-07-20', '2026-07-20', 339000, 'Canon India'),
  ('AST014', 'Jabra Evolve2 85', 'Peripherals', 'JAB-2024-030', 'assigned', 'Ananya Iyer', 'EMP004', 'HQ - Floor 3', '2024-03-10', '2026-03-10', 29999, 'Jabra'),
  ('AST015', 'Synology NAS DS920+', 'Storage', 'SYN-2023-005', 'active', NULL, NULL, 'Data Center', '2023-11-01', '2026-11-01', 52000, 'Synology'),
  ('AST016', 'LG 32" 4K Monitor', 'Monitors', 'LG32-2024-007', 'retired', NULL, NULL, 'Warehouse', '2020-09-01', '2023-09-01', 38000, 'LG Electronics')
ON CONFLICT (id) DO NOTHING;

-- MAINTENANCE LOGS
INSERT INTO maintenance_logs (id, asset_id, asset_name, type, date, status, description, cost, technician) VALUES
  ('MNT001', 'AST004', 'ThinkPad X1 Carbon', 'corrective', '2025-04-10', 'in-progress', 'Screen flickering issue — LCD panel replacement required', 18500, 'TechFix Solutions'),
  ('MNT002', 'AST010', 'APC Smart-UPS 3000', 'preventive', '2025-04-08', 'pending', 'Annual battery health check and firmware update', 5000, 'PowerCare Services'),
  ('MNT003', 'AST003', 'HP LaserJet Pro', 'preventive', '2025-03-25', 'completed', 'Routine toner replacement and roller cleaning', 3200, 'HP Authorized Service'),
  ('MNT004', 'AST009', 'Dell PowerEdge R740', 'preventive', '2025-03-15', 'completed', 'Server rack cooling system inspection and dust cleaning', 8000, 'DataCenter Pros'),
  ('MNT005', 'AST001', 'MacBook Pro 16"', 'corrective', '2025-02-28', 'completed', 'Battery swelling — replaced under warranty', 0, 'Apple Authorized Service'),
  ('MNT006', 'AST007', 'Cisco IP Phone 8845', 'corrective', '2025-01-20', 'completed', 'Device malfunction — marked for retirement', 0, 'In-house IT'),
  ('MNT007', 'AST015', 'Synology NAS DS920+', 'preventive', '2025-04-12', 'pending', 'RAID health check and backup verification', 4500, 'DataCenter Pros'),
  ('MNT008', 'AST002', 'Dell UltraSharp 27"', 'corrective', '2025-03-01', 'completed', 'Dead pixel cluster — panel replaced under warranty', 0, 'Dell Authorized Service'),
  ('MNT009', 'AST006', 'iPhone 15 Pro', 'emergency', '2025-04-05', 'completed', 'Cracked screen replacement after accidental drop', 25000, 'Apple Authorized Service'),
  ('MNT010', 'AST012', 'Ergotron Sit-Stand Desk', 'corrective', '2025-03-20', 'completed', 'Motor malfunction in height adjustment mechanism', 12000, 'Ergotron Support')
ON CONFLICT (id) DO NOTHING;
