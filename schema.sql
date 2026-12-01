CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('product', 'project', 'client', 'gallery')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1)),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS content_items_kind_order ON content_items(kind, display_order);
CREATE INDEX IF NOT EXISTS admin_sessions_expiry ON admin_sessions(expires_at);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('companyName', 'HUMASHA GOODS WHOLESALERS LLC'),
  ('whatsappNumber', '+971 52 264 6668'),
  ('email', 'humashagoodswholesalersllc@gmail.com'),
  ('address', 'P.O. BOX 96234, DUBAI, UAE'),
  ('logoUrl', '/Logo_final.png'),
  ('websiteTitle', 'Humasha Goods Wholesalers LLC | Industrial & Project Supply'),
  ('websiteDescription', 'A Dubai-based supplier of industrial tools, construction materials, and project-related products.'),
  ('hero_heading', 'Your trusted partner for industrial & project supply.'),
  ('hero_description', 'Reliable sourcing for the tools, materials, and essential products that keep ambitious projects moving.'),
  ('about_eyebrow', 'Built around dependable supply'),
  ('about_heading', 'Materials that move projects forward.'),
  ('about_description', 'HUMASHA GOODS WHOLESALERS LLC connects project teams with a focused range of industrial, construction, and building materials.'),
  ('about_scope', '["Industrial tools & equipment","Construction & building materials","Project supply & sourcing"]'),
  ('vision', 'To be a dependable supply partner for the teams building the places and infrastructure of tomorrow.'),
  ('mission', 'To provide practical access to quality industrial and project-related products through responsive service, thoughtful sourcing, and consistent communication.'),
  ('objectives', '["Support project teams with dependable product access.","Build long-term relationships through responsive service.","Keep sourcing clear, practical, and aligned to project needs."]'),
  ('principles', '["Dependability","Responsiveness","Practical sourcing","Long-term relationships"]');

INSERT OR IGNORE INTO content_items (id, kind, title, description, icon, display_order) VALUES
  ('building-materials', 'product', 'Building Materials & Construction Materials', 'Core materials for building, maintenance, and site operations.', 'building', 0),
  ('sandwich-panel', 'product', 'Sandwich Panel', 'Panel solutions for practical, efficient project applications.', 'layers', 1),
  ('fasteners', 'product', 'Fasteners', 'Essential fastening products for construction and industrial work.', 'bolt', 2),
  ('fire-equipment', 'product', 'Fire Equipment', 'Safety-focused equipment for responsible project environments.', 'flame', 3),
  ('chemical-items', 'product', 'Chemical Items', 'Selected chemical items for industrial and construction requirements.', 'flask', 4),
  ('dwt-tools', 'product', 'DWT Tools', 'Tools and equipment for demanding work across the project site.', 'hammer', 5),
  ('epdm-rubber', 'product', 'EPDM Rubber Items', 'Durable rubber products for construction and industrial applications.', 'circle', 6),
  ('hdpe-pipes', 'product', 'HDPE Pipe & Fittings', 'Pipe and fitting solutions for reliable project installation.', 'pipeline', 7),
  ('valves-electrical', 'product', 'Valves & Electrical Items', 'Practical components supporting systems, services, and site work.', 'zap', 8),
  ('rooppur', 'project', 'Rooppur Nuclear Power Plant Project', 'A project relationship included in the company profile.', '', 0),
  ('padma-bridge', 'project', 'Padma Bridge Project', 'A project relationship included in the company profile.', '', 1);
