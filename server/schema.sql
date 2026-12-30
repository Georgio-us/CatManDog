CREATE TABLE IF NOT EXISTS catalog_products (
  id text PRIMARY KEY,
  name text NOT NULL,
  brand text,
  category text,
  pet text,
  image_path text,
  description text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '[]'::jsonb,
  food_type text,
  active boolean NOT NULL DEFAULT true,
  source jsonb NOT NULL DEFAULT '{}'::jsonb,
  imported_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE catalog_products ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE catalog_products ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE catalog_products ADD COLUMN IF NOT EXISTS food_type text;
ALTER TABLE catalog_products ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS catalog_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catalog_variants (
  id text PRIMARY KEY,
  product_id text NOT NULL REFERENCES catalog_products(id),
  label text NOT NULL,
  image_path text,
  description text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_price_cents integer CHECK (source_price_cents > 0),
  price_override_cents integer CHECK (price_override_cents > 0),
  purchase_price_cents integer CHECK (purchase_price_cents >= 0),
  price_confirmed boolean NOT NULL DEFAULT false,
  source_orderable boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  availability text NOT NULL DEFAULT 'source_on_demand'
    CHECK (availability IN ('on_hand', 'source_on_demand', 'pending', 'unavailable')),
  sale_status text NOT NULL DEFAULT 'available'
    CHECK (sale_status IN ('available', 'preorder', 'unavailable')),
  stock_quantity integer CHECK (stock_quantity >= 0),
  tax_rate_bps integer CHECK (tax_rate_bps BETWEEN 0 AND 10000),
  reorder_point integer NOT NULL DEFAULT 2 CHECK (reorder_point BETWEEN 0 AND 99998),
  target_stock integer NOT NULL DEFAULT 6 CHECK (target_stock BETWEEN 1 AND 99999 AND target_stock > reorder_point),
  source jsonb NOT NULL DEFAULT '{}'::jsonb,
  imported_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS catalog_variants_product_id_idx ON catalog_variants(product_id);
ALTER TABLE catalog_variants DROP CONSTRAINT IF EXISTS catalog_variants_availability_check;
ALTER TABLE catalog_variants ADD CONSTRAINT catalog_variants_availability_check
  CHECK (availability IN ('on_hand', 'source_on_demand', 'pending', 'unavailable'));
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS source_orderable boolean NOT NULL DEFAULT true;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS sale_reason text;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS sale_status text NOT NULL DEFAULT 'available'
  CHECK (sale_status IN ('available', 'preorder', 'unavailable'));
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS image_path text;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS display_priority integer NOT NULL DEFAULT 0
  CHECK (display_priority BETWEEN 0 AND 999);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS review_note text NOT NULL DEFAULT '';
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS reserved_quantity integer NOT NULL DEFAULT 0
  CHECK (reserved_quantity >= 0);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS reorder_point integer NOT NULL DEFAULT 2
  CHECK (reorder_point BETWEEN 0 AND 99998);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS target_stock integer NOT NULL DEFAULT 6
  CHECK (target_stock BETWEEN 1 AND 99999 AND target_stock > reorder_point);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS tax_rate_bps integer
  CHECK (tax_rate_bps BETWEEN 0 AND 10000);

CREATE TABLE IF NOT EXISTS billing_profile (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  legal_name text NOT NULL DEFAULT '',
  tax_id text NOT NULL DEFAULT '',
  street_address text NOT NULL DEFAULT '',
  postal_code text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  province text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  delivery_tax_rate_bps integer CHECK (delivery_tax_rate_bps BETWEEN 0 AND 10000),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY,
  name text NOT NULL UNIQUE,
  contact_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  terms text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'distributor' CHECK (kind IN ('distributor','brand')),
  stage text NOT NULL DEFAULT 'lead' CHECK (stage IN ('lead','contacted','onboarding','catalog','ready','paused')),
  lead_days integer CHECK (lead_days BETWEEN 0 AND 365),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS notes text NOT NULL DEFAULT '';
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'distributor'
  CHECK (kind IN ('distributor','brand'));
ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS stage text NOT NULL DEFAULT 'lead'
  CHECK (stage IN ('lead','contacted','onboarding','catalog','ready','paused'));

CREATE TABLE IF NOT EXISTS supplier_offers (
  id uuid PRIMARY KEY,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  variant_id text NOT NULL REFERENCES catalog_variants(id) ON DELETE CASCADE,
  cost_cents integer CHECK (cost_cents >= 0),
  vat_included boolean NOT NULL DEFAULT true,
  minimum_quantity integer NOT NULL DEFAULT 1 CHECK (minimum_quantity BETWEEN 1 AND 99999),
  source_url text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  preferred boolean NOT NULL DEFAULT false,
  checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(supplier_id, variant_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS supplier_offers_one_preferred_idx
  ON supplier_offers(variant_id) WHERE preferred=true;
CREATE INDEX IF NOT EXISTS supplier_offers_variant_idx ON supplier_offers(variant_id);

CREATE TABLE IF NOT EXISTS supplier_catalog_sources (
  id text PRIMARY KEY,
  supplier_name text NOT NULL,
  brand text NOT NULL,
  price_date date NOT NULL,
  source_file text NOT NULL,
  shop_price_tax_basis text NOT NULL DEFAULT 'unknown',
  retail_price_tax_basis text NOT NULL DEFAULT 'includes_iva',
  imported_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS supplier_catalog_items (
  id text PRIMARY KEY,
  source_id text NOT NULL REFERENCES supplier_catalog_sources(id) ON DELETE RESTRICT,
  article text NOT NULL,
  name text NOT NULL,
  line text NOT NULL DEFAULT '',
  weight text NOT NULL DEFAULT '',
  ean text NOT NULL DEFAULT '',
  shop_price_cents integer CHECK (shop_price_cents >= 0),
  recommended_price_cents integer CHECK (recommended_price_cents >= 0),
  minimum_price_cents integer CHECK (minimum_price_cents >= 0),
  raw_prices jsonb NOT NULL DEFAULT '{}'::jsonb,
  source_row integer NOT NULL,
  UNIQUE(source_id,article)
);
CREATE INDEX IF NOT EXISTS supplier_catalog_items_source_idx
  ON supplier_catalog_items(source_id,line,name);

CREATE TABLE IF NOT EXISTS staff_accounts (
  id uuid PRIMARY KEY,
  google_sub text NOT NULL UNIQUE,
  email text NOT NULL,
  name text NOT NULL DEFAULT '',
  role text NOT NULL CHECK (role IN ('owner','support')),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
CREATE TABLE IF NOT EXISTS staff_sessions (
  id uuid PRIMARY KEY,
  staff_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS staff_sessions_staff_idx ON staff_sessions(staff_id);

CREATE TABLE IF NOT EXISTS supplier_catalog_matches (
  item_id text PRIMARY KEY REFERENCES supplier_catalog_items(id) ON DELETE CASCADE,
  source_id text NOT NULL REFERENCES supplier_catalog_sources(id) ON DELETE CASCADE,
  variant_id text NOT NULL REFERENCES catalog_variants(id) ON DELETE CASCADE,
  match_method text NOT NULL CHECK (match_method IN ('ean','manual','draft','catalog')),
  matched_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  matched_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(source_id,variant_id)
);
CREATE TABLE IF NOT EXISTS selected_supplier_items (
  item_id text PRIMARY KEY REFERENCES supplier_catalog_items(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99999),
  retail_units_per_purchase_unit integer CHECK (retail_units_per_purchase_unit BETWEEN 1 AND 99999),
  selected_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  selected_at timestamptz NOT NULL DEFAULT now()
);
-- Isolated checkout rehearsal. These rows never enter orders, stock or Stripe.
CREATE SEQUENCE IF NOT EXISTS launch_test_order_number_seq START WITH 1000;
CREATE TABLE IF NOT EXISTS launch_test_orders (
  id uuid PRIMARY KEY,
  batch_id uuid NOT NULL,
  owner_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,
  number text NOT NULL UNIQUE,
  items jsonb NOT NULL,
  contact jsonb NOT NULL,
  address jsonb NOT NULL,
  delivery jsonb NOT NULL,
  subtotal_cents integer NOT NULL CHECK (subtotal_cents >= 0),
  delivery_cents integer NOT NULL CHECK (delivery_cents >= 0),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS launch_test_orders_created_idx ON launch_test_orders(created_at DESC);
ALTER TABLE supplier_catalog_matches
  DROP CONSTRAINT IF EXISTS supplier_catalog_matches_match_method_check;
ALTER TABLE supplier_catalog_matches
  ADD CONSTRAINT supplier_catalog_matches_match_method_check
  CHECK (match_method IN ('ean','manual','draft','catalog'));

CREATE TABLE IF NOT EXISTS admin_audit_events (
  id uuid PRIMARY KEY,
  staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_id text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_audit_events_created_idx ON admin_audit_events(created_at DESC);

-- The 01.03.2026 Royal Canin PDF tariff corrects three duplicated Kitten Persian
-- EAN values in the accompanying Excel sheet. Keep the source row and price.
WITH corrections(article, old_ean, new_ean) AS (VALUES
  ('2554001', '9003579001165', '3182550721202'),
  ('2554201', '9003579001202', '3182550721219'),
  ('2554401', '9003579001240', '3182550721226')
), fixed AS (
  UPDATE supplier_catalog_items i SET ean=c.new_ean,
    raw_prices=i.raw_prices || '{"eanCorrectionSource":"Tarifas-PSR-2026.pdf"}'::jsonb
  FROM corrections c WHERE i.source_id='royal-canin-2026-03-01'
    AND i.article=c.article AND i.ean=c.old_ean
  RETURNING i.id,i.ean
)
INSERT INTO admin_audit_events(id,staff_id,action,target_id,details)
SELECT md5('royal-canin-ean-fix:' || id)::uuid,NULL,'supplier_catalog_ean_corrected',id,
  jsonb_build_object('ean',ean,'source','Tarifas-PSR-2026.pdf') FROM fixed
ON CONFLICT(id) DO NOTHING;

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text,
  google_sub text,
  name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS google_sub text;
ALTER TABLE customers ALTER COLUMN password_hash DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS customers_google_sub_idx ON customers(google_sub) WHERE google_sub IS NOT NULL;
CREATE TABLE IF NOT EXISTS customer_sessions (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customer_sessions_customer_id_idx ON customer_sessions(customer_id);

CREATE TABLE IF NOT EXISTS auth_links (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('verify','reset')),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE auth_links ADD COLUMN IF NOT EXISTS promo_code text;
CREATE INDEX IF NOT EXISTS auth_links_customer_kind_idx ON auth_links(customer_id,kind);

CREATE TABLE IF NOT EXISTS pets (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  name text NOT NULL,
  species text NOT NULL CHECK (species IN ('cat','dog')),
  profile jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pets_customer_id_idx ON pets(customer_id);

CREATE TABLE IF NOT EXISTS customer_cabinet (
  customer_id uuid PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  revision integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE customer_cabinet ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 0;

CREATE SEQUENCE IF NOT EXISTS order_number_seq START WITH 10000;
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY,
  number text NOT NULL UNIQUE,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  whatsapp_opt_in boolean NOT NULL DEFAULT false,
  delivery_address jsonb NOT NULL,
  delivery_preference jsonb NOT NULL,
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received','packing','delivering','delivered','cancelled')),
  payment_status text NOT NULL DEFAULT 'awaiting_payment'
    CHECK (payment_status IN ('awaiting_payment','pending','paid','failed','refunded')),
  subtotal_cents integer NOT NULL CHECK (subtotal_cents >= 0),
  discount_cents integer NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
  delivery_cents integer NOT NULL CHECK (delivery_cents >= 0),
  delivery_tax_rate_bps integer CHECK (delivery_tax_rate_bps BETWEEN 0 AND 10000),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  promo_code text,
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_email_idx ON orders(lower(email));
CREATE INDEX IF NOT EXISTS orders_promo_code_idx ON orders(promo_code);
CREATE INDEX IF NOT EXISTS orders_customer_id_idx ON orders(customer_id);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_state text NOT NULL DEFAULT 'legacy'
  CHECK (stock_state IN ('legacy','reserved','released','consumed'));
ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
UPDATE orders SET is_test=true WHERE
  (number='CMD-10001' AND customer_name='CatManDog TEST' AND email='fahrengheit1@gmail.com') OR
  (number='CMD-10002' AND customer_name='Тест CatManDog' AND email='support@catmandog.es') OR
  (number='CMD-10003' AND customer_name='Тест' AND email='test@example.com');
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_tax_rate_bps integer
  CHECK (delivery_tax_rate_bps BETWEEN 0 AND 10000);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_checkout_session_id text UNIQUE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_checkout_url text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_payment_intent_id text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_fee_cents integer CHECK (stripe_fee_cents >= 0);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_fee_transaction_id text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS stripe_fee_checked_at timestamptz;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_expires_at timestamptz;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS buyer_phone text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ru'
  CHECK (locale IN ('ru','es','uk','en'));
ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmation_sent_at timestamptz;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmation_error text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS telegram_alert_pending boolean NOT NULL DEFAULT false;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS telegram_alert_attempted_at timestamptz;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS telegram_notified_at timestamptz;
UPDATE orders SET buyer_phone=right(regexp_replace(phone,'[^0-9]','','g'),9)
  WHERE buyer_phone IS NULL AND length(regexp_replace(phone,'[^0-9]','','g'))>=9;
CREATE INDEX IF NOT EXISTS orders_buyer_phone_idx ON orders(buyer_phone);

CREATE TABLE IF NOT EXISTS stripe_events (
  id text PRIMARY KEY,
  type text NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  variant_id text NOT NULL,
  name text NOT NULL,
  variant_label text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  tax_rate_bps integer CHECK (tax_rate_bps BETWEEN 0 AND 10000),
  source_mode text NOT NULL CHECK (source_mode IN ('on_hand','open_order','source_on_demand'))
);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items(order_id);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS offer_percent smallint NOT NULL DEFAULT 0
  CHECK (offer_percent BETWEEN 0 AND 99);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS coupon_cents integer CHECK (coupon_cents >= 0);
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS offer_start timestamptz;
ALTER TABLE catalog_variants ADD COLUMN IF NOT EXISTS offer_end timestamptz;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS offer_percent smallint NOT NULL DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS regular_price_cents integer;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS configuration jsonb;

CREATE TABLE IF NOT EXISTS product_review_invitations (
  token_hash text PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '90 days')
);
CREATE INDEX IF NOT EXISTS product_review_invitations_order_idx ON product_review_invitations(order_id);
ALTER TABLE product_review_invitations ADD COLUMN IF NOT EXISTS proof_hash text;
ALTER TABLE product_review_invitations ADD COLUMN IF NOT EXISTS proof_sent_at timestamptz;
ALTER TABLE product_review_invitations ADD COLUMN IF NOT EXISTS direct_access boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS product_reviews (
  order_item_id uuid PRIMARY KEY REFERENCES order_items(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 60),
  comment text NOT NULL CHECK (char_length(comment) <= 1200),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS verified_by_email boolean NOT NULL DEFAULT false;
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS verified_by_invitation boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS order_items_review_variant_idx ON order_items(variant_id);

CREATE TABLE IF NOT EXISTS store_reviews (
  order_id uuid PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 60),
  comment text NOT NULL CHECK (char_length(comment) <= 1200),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gift_box_stock (
  id text PRIMARY KEY,
  capacity integer NOT NULL CHECK (capacity >= 0)
);
INSERT INTO gift_box_stock(id,capacity) VALUES('house-12x12x11',12)
  ON CONFLICT(id) DO NOTHING;

CREATE TABLE IF NOT EXISTS recurring_orders (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  source_order_id uuid NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  items jsonb NOT NULL,
  cadence_weeks integer NOT NULL CHECK (cadence_weeks IN (2,4,6)),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','cancelled')),
  next_review_on date NOT NULL,
  last_reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS recurring_orders_customer_idx ON recurring_orders(customer_id,created_at DESC);
CREATE INDEX IF NOT EXISTS recurring_orders_due_idx ON recurring_orders(next_review_on) WHERE status='active';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS recurring_intent jsonb;
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_source_mode_check;
ALTER TABLE order_items ADD CONSTRAINT order_items_source_mode_check
  CHECK (source_mode IN ('on_hand','open_order','source_on_demand'));
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS tax_rate_bps integer
  CHECK (tax_rate_bps BETWEEN 0 AND 10000);

CREATE TABLE IF NOT EXISTS order_events (
  id uuid PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  type text NOT NULL,
  actor text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_events_order_id_idx ON order_events(order_id);

CREATE SEQUENCE IF NOT EXISTS purchase_order_number_seq START WITH 1000;
CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY,
  number text NOT NULL UNIQUE,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  created_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  creation_key text NOT NULL UNIQUE,
  request_hash text NOT NULL,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','ordered','partially_received','received','cancelled')),
  note text NOT NULL DEFAULT '',
  expected_date date,
  ordered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS purchase_orders_supplier_idx ON purchase_orders(supplier_id,created_at DESC);
CREATE INDEX IF NOT EXISTS purchase_orders_status_idx ON purchase_orders(status,created_at DESC);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id uuid PRIMARY KEY,
  purchase_order_id uuid NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  variant_id text NOT NULL,
  name_snapshot text NOT NULL,
  variant_label_snapshot text NOT NULL,
  ordered_quantity integer NOT NULL CHECK (ordered_quantity BETWEEN 1 AND 99999),
  received_quantity integer NOT NULL DEFAULT 0 CHECK (received_quantity >= 0),
  unit_cost_cents integer NOT NULL CHECK (unit_cost_cents >= 0),
  vat_included boolean NOT NULL DEFAULT true,
  UNIQUE(purchase_order_id,variant_id),
  CHECK (received_quantity <= ordered_quantity)
);
CREATE INDEX IF NOT EXISTS purchase_order_items_order_idx
  ON purchase_order_items(purchase_order_id);
CREATE INDEX IF NOT EXISTS purchase_order_items_variant_idx
  ON purchase_order_items(variant_id);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id uuid PRIMARY KEY,
  variant_id text NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  unit_cost_cents integer CHECK (unit_cost_cents >= 0),
  idempotency_key text,
  reason text NOT NULL CHECK (reason IN ('receipt','adjustment','order_reserved',
    'order_released','order_fulfilled','legacy_order_cancelled','repack_out','repack_in',
    'marketing_expense','personal_expense','manual_sale','manual_sale_correction')),
  delta_on_hand integer NOT NULL DEFAULT 0,
  delta_reserved integer NOT NULL DEFAULT 0,
  on_hand_after integer,
  reserved_after integer NOT NULL,
  note text NOT NULL DEFAULT '',
  purchase_order_item_id uuid REFERENCES purchase_order_items(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (delta_on_hand <> 0 OR delta_reserved <> 0)
);
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL;
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS unit_cost_cents integer CHECK (unit_cost_cents >= 0);
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS idempotency_key text;
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS purchase_order_item_id uuid
  REFERENCES purchase_order_items(id) ON DELETE SET NULL;
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS unit_cost_includes_iva boolean;
ALTER TABLE inventory_movements DROP CONSTRAINT IF EXISTS inventory_movements_reason_check;
ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_reason_check
  CHECK (reason IN ('receipt','adjustment','order_reserved','order_released',
    'order_fulfilled','legacy_order_cancelled','repack_out','repack_in',
    'marketing_expense','personal_expense','manual_sale','manual_sale_correction'));
CREATE UNIQUE INDEX IF NOT EXISTS inventory_movements_idempotency_idx
  ON inventory_movements(idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS inventory_movements_variant_idx
  ON inventory_movements(variant_id,created_at DESC);
CREATE INDEX IF NOT EXISTS inventory_movements_order_idx ON inventory_movements(order_id);
CREATE INDEX IF NOT EXISTS inventory_movements_purchase_item_idx
  ON inventory_movements(purchase_order_item_id);

CREATE TABLE IF NOT EXISTS external_sales (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  sale_date date NOT NULL,
  customer_note text NOT NULL DEFAULT '',
  payment_channel text NOT NULL,
  payment_status text NOT NULL CHECK (payment_status IN ('pending','paid','refunded')),
  paid_on date,
  gross_cents integer NOT NULL CHECK (gross_cents >= 0),
  product_cost_cents integer NOT NULL CHECK (product_cost_cents >= 0),
  gift_cost_cents integer NOT NULL DEFAULT 0 CHECK (gift_cost_cents >= 0),
  documentation_status text NOT NULL DEFAULT 'pending'
    CHECK (documentation_status IN ('pending','recorded')),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS date_basis text NOT NULL DEFAULT 'sale'
  CHECK (date_basis IN ('sale','confirmation'));
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS extra_received_cents integer NOT NULL DEFAULT 0
  CHECK (extra_received_cents >= 0);
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS gift_description text;
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS discount_cents integer NOT NULL DEFAULT 0
  CHECK (discount_cents >= 0);
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS fulfillment_status text NOT NULL DEFAULT 'handed_over'
  CHECK (fulfillment_status IN ('paid_pending_delivery','handed_over'));
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS item_snapshot jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE TABLE IF NOT EXISTS external_sale_items (
  sale_id uuid NOT NULL REFERENCES external_sales(id) ON DELETE CASCADE,
  variant_id text NOT NULL REFERENCES catalog_variants(id),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  purchase_cost_cents integer NOT NULL CHECK (purchase_cost_cents >= 0),
  stock_movement_id uuid NOT NULL UNIQUE REFERENCES inventory_movements(id),
  PRIMARY KEY(sale_id,variant_id)
);
ALTER TABLE external_sales ALTER COLUMN product_cost_cents DROP NOT NULL;
ALTER TABLE external_sale_items ALTER COLUMN purchase_cost_cents DROP NOT NULL;
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS expected_cents integer CHECK (expected_cents > 0);
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS unconfirmed_costs text[] NOT NULL DEFAULT '{}';
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS gift_writeoff_id uuid REFERENCES inventory_movements(id);
CREATE UNIQUE INDEX IF NOT EXISTS external_sales_gift_writeoff_idx ON external_sales(gift_writeoff_id);
ALTER TABLE external_sale_items ADD COLUMN IF NOT EXISTS purchase_document_ref text;
ALTER TABLE external_sale_items ADD COLUMN IF NOT EXISTS purchase_taxes_confirmed boolean;
ALTER TABLE external_sales ADD COLUMN IF NOT EXISTS correction_version integer NOT NULL DEFAULT 0;
ALTER TABLE external_sale_items ADD COLUMN IF NOT EXISTS corrected_quantity integer CHECK (corrected_quantity >= 0);
ALTER TABLE external_sale_items ADD COLUMN IF NOT EXISTS physical_quantity integer CHECK (physical_quantity >= 0);
ALTER TABLE external_sale_items ADD COLUMN IF NOT EXISTS purchase_costs_mixed boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS external_sale_correction_audit_idx ON admin_audit_events(target_id,created_at)
  WHERE action='external_sale_corrected';
CREATE INDEX IF NOT EXISTS external_sales_sale_date_idx
  ON external_sales(sale_date DESC,created_at DESC);

-- Packaging consumed for an actual hand-off. Costs retain four decimal places
-- in EUR so the whole hand-off is rounded only once for the dashboard.
CREATE TABLE IF NOT EXISTS sale_packaging_items (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  external_sale_id uuid REFERENCES external_sales(id) ON DELETE CASCADE,
  material_code text NOT NULL,
  material_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_cost_1e4 integer NOT NULL CHECK (unit_cost_1e4 >= 0),
  source_document text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((order_id IS NULL) <> (external_sale_id IS NULL)),
  UNIQUE (order_id, material_code),
  UNIQUE (external_sale_id, material_code)
);
CREATE INDEX IF NOT EXISTS sale_packaging_order_idx ON sale_packaging_items(order_id);
CREATE INDEX IF NOT EXISTS sale_packaging_external_idx ON sale_packaging_items(external_sale_id);

CREATE TABLE IF NOT EXISTS order_gift_items (
  id uuid PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  gift_code text NOT NULL,
  description text NOT NULL,
  cost_cents integer NOT NULL CHECK (cost_cents >= 0),
  expense_reference text NOT NULL DEFAULT '',
  UNIQUE (order_id, gift_code)
);

ALTER TABLE order_gift_items ADD COLUMN IF NOT EXISTS returned_at timestamptz;

CREATE TABLE IF NOT EXISTS sale_cash_expenses (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  external_sale_id uuid REFERENCES external_sales(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('delivery','other')),
  description text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  incurred_on date,
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((order_id IS NULL) <> (external_sale_id IS NULL))
);
CREATE INDEX IF NOT EXISTS sale_cash_expenses_order_idx ON sale_cash_expenses(order_id);
CREATE INDEX IF NOT EXISTS sale_cash_expenses_external_idx ON sale_cash_expenses(external_sale_id);

CREATE TABLE IF NOT EXISTS owner_expenses (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  expense_date date NOT NULL,
  item_name text NOT NULL,
  supplier_sku text,
  variant_id text REFERENCES catalog_variants(id),
  quantity integer NOT NULL CHECK (quantity > 0),
  total_cost_cents integer NOT NULL CHECK (total_cost_cents >= 0),
  category text NOT NULL CHECK (category IN ('personal','welcome_gift')),
  recipient text NOT NULL,
  stock_movement_id uuid UNIQUE REFERENCES inventory_movements(id),
  related_sale_reference text REFERENCES external_sales(reference),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS owner_expenses_date_idx
  ON owner_expenses(expense_date DESC,created_at DESC);

-- Verified, fully loaded cost of the currently received batch for a SKU.
-- Separate from the supplier tariff stored on catalog_variants. This table
-- never changes stock quantities and can be replaced when a new batch arrives.
CREATE TABLE IF NOT EXISTS verified_purchase_costs (
  variant_id text PRIMARY KEY REFERENCES catalog_variants(id) ON DELETE CASCADE,
  document_ref text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  total_cost_cents integer NOT NULL CHECK (total_cost_cents >= 0),
  nominal_cost_cents integer CHECK (nominal_cost_cents >= 0),
  note text NOT NULL DEFAULT '',
  created_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory_receipt_documents (
  movement_id uuid PRIMARY KEY REFERENCES inventory_movements(id) ON DELETE CASCADE,
  filename text NOT NULL,
  mime text NOT NULL CHECK (mime IN ('application/pdf','image/png','image/jpeg')),
  sha256 text NOT NULL,
  bytes bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- A single private file may cover several movements in one delivery.
CREATE TABLE IF NOT EXISTS inventory_receipt_links (
  movement_id uuid PRIMARY KEY REFERENCES inventory_movements(id) ON DELETE CASCADE,
  document_movement_id uuid NOT NULL REFERENCES inventory_receipt_documents(movement_id),
  CHECK (movement_id <> document_movement_id)
);
CREATE OR REPLACE VIEW inventory_receipt_evidence AS
  SELECT movement_id,filename,mime,sha256,bytes FROM inventory_receipt_documents
  UNION ALL
  SELECT l.movement_id,d.filename,d.mime,d.sha256,d.bytes
  FROM inventory_receipt_links l JOIN inventory_receipt_documents d
    ON d.movement_id=l.document_movement_id
  WHERE NOT EXISTS (SELECT 1 FROM inventory_receipt_documents own WHERE own.movement_id=l.movement_id);

-- Physical supplier deliveries, separate from orders placed in supplier cabinets.
-- PDF and payment evidence are private database records, never public static files.
CREATE TABLE IF NOT EXISTS supplier_delivery_imports (
  id uuid PRIMARY KEY,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  document_number text NOT NULL,
  supplier_order text NOT NULL DEFAULT '',
  document_date date NOT NULL,
  document_sha256 text NOT NULL UNIQUE,
  document_filename text NOT NULL,
  document_mime text NOT NULL DEFAULT 'application/pdf',
  document_bytes bytea NOT NULL,
  proof_filename text,
  proof_mime text,
  proof_sha256 text,
  proof_bytes bytea,
  proof_amounts_cents jsonb NOT NULL DEFAULT '[]'::jsonb,
  totals jsonb NOT NULL,
  lines jsonb NOT NULL,
  created_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(supplier_id,document_number)
);
CREATE INDEX IF NOT EXISTS supplier_delivery_imports_supplier_idx
  ON supplier_delivery_imports(supplier_id,document_date DESC);
CREATE TABLE IF NOT EXISTS supplier_delivery_mappings (
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  supplier_code text NOT NULL,
  variant_id text NOT NULL REFERENCES catalog_variants(id) ON DELETE RESTRICT,
  retail_units_per_purchase_unit integer NOT NULL CHECK (retail_units_per_purchase_unit BETWEEN 1 AND 99999),
  pieces_per_retail_unit integer NOT NULL CHECK (pieces_per_retail_unit BETWEEN 1 AND 99999),
  updated_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(supplier_id,supplier_code)
);

CREATE TABLE IF NOT EXISTS churu_repack_batches (
  idempotency_key text PRIMARY KEY,
  product_id text NOT NULL REFERENCES catalog_products(id),
  operation text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 9999),
  staff_id uuid NOT NULL REFERENCES staff_accounts(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS service_requests (
  id uuid PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('support','return','availability')),
  email text NOT NULL,
  contact_name text NOT NULL DEFAULT '',
  contact_phone text NOT NULL DEFAULT '',
  product_id text,
  variant_id text,
  quantity integer,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS order_number_input text;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS contact_name text NOT NULL DEFAULT '';
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS contact_phone text NOT NULL DEFAULT '';
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS payload jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS external_sale_id uuid REFERENCES external_sales(id) ON DELETE SET NULL;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS telegram_alert_pending boolean NOT NULL DEFAULT false;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS telegram_alert_attempted_at timestamptz;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS telegram_notified_at timestamptz;
ALTER TABLE service_requests DROP CONSTRAINT IF EXISTS service_requests_kind_check;
ALTER TABLE service_requests ADD CONSTRAINT service_requests_kind_check
  CHECK (kind IN ('support','return','availability','urgent','coupon'));
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ru'
  CHECK (locale IN ('ru','es','uk','en'));

ALTER TABLE service_requests DROP CONSTRAINT IF EXISTS service_requests_locale_check;
ALTER TABLE service_requests ADD CONSTRAINT service_requests_locale_check CHECK (locale IN ('ru','es','uk','en'));
CREATE INDEX IF NOT EXISTS service_requests_order_id_idx ON service_requests(order_id);
CREATE UNIQUE INDEX IF NOT EXISTS service_requests_external_sale_idx
  ON service_requests(external_sale_id) WHERE external_sale_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS service_requests_urgent_telegram_idx
  ON service_requests(created_at) WHERE kind='urgent' AND telegram_alert_pending=true;
UPDATE service_requests SET telegram_alert_pending=true
  WHERE kind='urgent' AND status='new' AND telegram_notified_at IS NULL
    AND created_at >= now() - interval '24 hours';

CREATE TABLE IF NOT EXISTS service_request_replies (
  id uuid PRIMARY KEY,
  request_id uuid NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  message text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS service_request_replies_request_id_idx ON service_request_replies(request_id);

CREATE TABLE IF NOT EXISTS promo_codes (
  code text PRIMARY KEY,
  percent_off integer NOT NULL DEFAULT 0 CHECK (percent_off BETWEEN 0 AND 100),
  free_delivery boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT false,
  max_uses integer CHECK (max_uses >= 0),
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  expires_at timestamptz
);
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'general';
ALTER TABLE promo_codes DROP CONSTRAINT IF EXISTS promo_codes_kind_check;
ALTER TABLE promo_codes ADD CONSTRAINT promo_codes_kind_check
  CHECK (kind IN ('general','second_order','paper_shared'));
ALTER TABLE promo_codes DROP CONSTRAINT IF EXISTS promo_codes_paper_shared_rules;
ALTER TABLE promo_codes ADD CONSTRAINT promo_codes_paper_shared_rules
  CHECK (kind<>'paper_shared' OR (percent_off=10 AND max_uses>0));
INSERT INTO promo_codes(code,kind,percent_off,free_delivery,active,max_uses,used_count,expires_at)
VALUES('CMD10-D8E2EYWE','paper_shared',10,false,true,100,0,now() + interval '90 days')
ON CONFLICT DO NOTHING;
INSERT INTO promo_codes(code,kind,percent_off,free_delivery,active,max_uses,used_count,expires_at)
VALUES('SUISSAVECINOS10','paper_shared',10,true,true,40,0,NULL)
ON CONFLICT(code) DO UPDATE SET kind='paper_shared',percent_off=10,free_delivery=true,
  active=true,max_uses=40,expires_at=NULL
WHERE promo_codes.kind='paper_shared' AND promo_codes.percent_off=10
  AND promo_codes.free_delivery=false AND promo_codes.max_uses=100 AND promo_codes.active=true;
INSERT INTO promo_codes(code,kind,percent_off,free_delivery,active,max_uses,used_count,expires_at)
VALUES('VALENCIA10','paper_shared',10,false,true,50,0,NULL)
ON CONFLICT(code) DO NOTHING;
INSERT INTO promo_codes(code,kind,percent_off,free_delivery,active,max_uses,used_count,expires_at)
VALUES('PETCONNECT','paper_shared',10,false,true,100,0,NULL)
ON CONFLICT(code) DO NOTHING;

CREATE TABLE IF NOT EXISTS customer_promos (
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  code text NOT NULL REFERENCES promo_codes(code) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(customer_id,code)
);

CREATE TABLE IF NOT EXISTS observed_carts (
  id uuid PRIMARY KEY,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_stage text NOT NULL DEFAULT 'cart'
    CHECK (current_stage IN ('cart','cart_opened','checkout','review','payment')),
  furthest_stage text NOT NULL DEFAULT 'cart'
    CHECK (furthest_stage IN ('cart','cart_opened','checkout','review','payment')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE observed_carts DROP CONSTRAINT IF EXISTS observed_carts_current_stage_check;
ALTER TABLE observed_carts ADD CONSTRAINT observed_carts_current_stage_check
  CHECK (current_stage IN ('cart','cart_opened','checkout','review','payment'));
ALTER TABLE observed_carts DROP CONSTRAINT IF EXISTS observed_carts_furthest_stage_check;
ALTER TABLE observed_carts ADD CONSTRAINT observed_carts_furthest_stage_check
  CHECK (furthest_stage IN ('cart','cart_opened','checkout','review','payment'));
CREATE INDEX IF NOT EXISTS observed_carts_updated_idx ON observed_carts(updated_at DESC);

CREATE TABLE IF NOT EXISTS site_visitors (
  visitor_number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  cart_id uuid PRIMARY KEY,
  visit_count integer NOT NULL DEFAULT 1,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS site_visit_events (
  visit_id uuid PRIMARY KEY,
  cart_id uuid NOT NULL REFERENCES site_visitors(cart_id) ON DELETE CASCADE,
  source text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE site_visit_events ADD COLUMN IF NOT EXISTS campaign_id text;
CREATE INDEX IF NOT EXISTS site_visit_events_created_idx ON site_visit_events(created_at DESC);
CREATE INDEX IF NOT EXISTS site_visit_events_campaign_idx
  ON site_visit_events(campaign_id, created_at DESC);

CREATE TABLE IF NOT EXISTS campaign_link_clicks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campaign_id text NOT NULL,
  destination text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS campaign_link_clicks_campaign_idx
  ON campaign_link_clicks(campaign_id, destination, created_at DESC);

CREATE TABLE IF NOT EXISTS telegram_bot_state (
  name text PRIMARY KEY,
  value bigint NOT NULL
);

CREATE TABLE IF NOT EXISTS observed_cart_events (
  id uuid PRIMARY KEY,
  cart_id uuid NOT NULL REFERENCES observed_carts(id) ON DELETE CASCADE,
  changes jsonb NOT NULL DEFAULT '[]'::jsonb,
  stage text NOT NULL CHECK (stage IN ('cart','checkout','review','payment')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS observed_cart_events_cart_idx
  ON observed_cart_events(cart_id,created_at DESC);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS cart_session_id uuid
  REFERENCES observed_carts(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS orders_cart_session_idx ON orders(cart_session_id);

CREATE TABLE IF NOT EXISTS journal_feedback (
  reader_key text PRIMARY KEY,
  language text NOT NULL CHECK (language IN ('es','ru','uk','en')),
  vote boolean,
  note text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE journal_feedback ADD COLUMN IF NOT EXISTS article_id text NOT NULL DEFAULT 'cat-neutering';
CREATE INDEX IF NOT EXISTS journal_feedback_article_idx ON journal_feedback(article_id);

-- Historical issues already excluded from a later stock valuation.
-- Keep their invoice basis separate from the sale's recorded cost.
-- Frozen cost of this issue. capital_cost_cents is reserved for retired inventory batches.
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS writeoff_total_cents integer
  CHECK (writeoff_total_cents > 0);
ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS capital_cost_cents integer
  CHECK (capital_cost_cents >= 0);
ALTER TABLE verified_purchase_costs ADD COLUMN IF NOT EXISTS supplier_label text;
ALTER TABLE verified_purchase_costs ADD COLUMN IF NOT EXISTS invoice_total_cents integer
  CHECK (invoice_total_cents >= 0);

CREATE TABLE IF NOT EXISTS marketing_events (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  title text NOT NULL,
  spent_on date NOT NULL,
  details jsonb NOT NULL,
  staff_id uuid REFERENCES staff_accounts(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS marketing_movements (
  reserve_cents integer NOT NULL DEFAULT 0 CHECK(reserve_cents>=0),
  movement_id uuid PRIMARY KEY REFERENCES inventory_movements(id),
  event_id uuid NOT NULL REFERENCES marketing_events(id)
);
CREATE TABLE IF NOT EXISTS marketing_reserves (
  id uuid PRIMARY KEY,
  event_id uuid NOT NULL REFERENCES marketing_events(id),
  name text NOT NULL,
  remaining integer NOT NULL CHECK(remaining>=0),
  cents integer NOT NULL CHECK(cents>=0)
);

-- Public admin links use a display id, never a browser's tracking credentials.
CREATE TABLE IF NOT EXISTS visit_timelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id uuid UNIQUE NOT NULL REFERENCES site_visit_events(visit_id) ON DELETE CASCADE,
  entry text NOT NULL,
  language text NOT NULL,
  device text NOT NULL,
  browser text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  active_seconds integer NOT NULL DEFAULT 0,
  event_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS timeline_activity ON visit_timelines(updated_at DESC);
CREATE TABLE IF NOT EXISTS visit_actions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  timeline_id uuid NOT NULL REFERENCES visit_timelines(id) ON DELETE CASCADE,
  event_id uuid NOT NULL UNIQUE,
  action text NOT NULL,
  page text NOT NULL,
  sku text,
  detail text,
  quantity integer,
  happened_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS timeline_actions ON visit_actions(timeline_id,happened_at,id);
CREATE TABLE IF NOT EXISTS visit_orders (
  order_id uuid PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  timeline_id uuid NOT NULL REFERENCES visit_timelines(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS timeline_orders ON visit_orders(timeline_id);

-- Sold lines keep their original price, tax, label and SKU. Warehouse substitutions are separate.
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS fulfilled_variant_id text REFERENCES catalog_variants(id);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS fulfilled_cost_cents integer CHECK (fulfilled_cost_cents>=0);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS fulfilled_cost_ref text;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS cost_review jsonb;

CREATE TABLE IF NOT EXISTS visit_daily (
  day date NOT NULL, source text NOT NULL, visits integer NOT NULL, detailed integer NOT NULL,
  carts integer NOT NULL, checkouts integer NOT NULL, payments integer NOT NULL, paid integer NOT NULL,
  PRIMARY KEY(day,source)
);

-- Reservations can expire. Only physical depletion permanently ends the offer.
CREATE OR REPLACE FUNCTION end_depleted_offer() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.offer_percent := 0;
  NEW.offer_start := NULL;
  NEW.offer_end := NULL;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS end_depleted_offer ON catalog_variants;
CREATE TRIGGER end_depleted_offer BEFORE UPDATE OF stock_quantity ON catalog_variants
  FOR EACH ROW WHEN (OLD.stock_quantity > 0 AND COALESCE(NEW.stock_quantity,0) = 0 AND NEW.offer_percent > 0)
  EXECUTE FUNCTION end_depleted_offer();

-- Existing installations also need the fourth storefront locale.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='orders'::regclass
    AND conname='orders_locale_check' AND pg_get_constraintdef(oid) NOT LIKE '%''en''%') THEN
    ALTER TABLE orders DROP CONSTRAINT orders_locale_check;
    ALTER TABLE orders ADD CONSTRAINT orders_locale_check CHECK (locale IN ('ru','es','uk','en'));
  END IF;
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='journal_feedback'::regclass
    AND conname='journal_feedback_language_check' AND pg_get_constraintdef(oid) NOT LIKE '%''en''%') THEN
    ALTER TABLE journal_feedback DROP CONSTRAINT journal_feedback_language_check;
    ALTER TABLE journal_feedback ADD CONSTRAINT journal_feedback_language_check CHECK (language IN ('es','ru','uk','en'));
  END IF;
END $$;

-- Support is independent of analytics, customer accounts and order history.
CREATE TABLE IF NOT EXISTS support_chat_messages (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  session_hash text NOT NULL,
  request_id uuid,
  chat_id text NOT NULL,
  telegram_id bigint,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_hash, request_id),
  UNIQUE (chat_id, telegram_id)
);
ALTER TABLE support_chat_messages ADD COLUMN IF NOT EXISTS whatsapp_requested boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS support_chat_history ON support_chat_messages(session_hash,id);
CREATE INDEX IF NOT EXISTS support_chat_expiry ON support_chat_messages(created_at);

-- Private owner notes. Names are not identities. Never join these to shopper responses.
CREATE TABLE IF NOT EXISTS admin_customer_memos (
  customer_id uuid UNIQUE REFERENCES customers(id) ON DELETE CASCADE,
  external_id uuid UNIQUE REFERENCES external_sales(id) ON DELETE CASCADE,
  guest_order_id uuid UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  memo text NOT NULL CHECK (char_length(memo) <= 2000),
  revision integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(customer_id, external_id, guest_order_id) = 1)
);
