-- Office CRM for allocations, voids, utilities, landlord records and repairs.
-- Amounts are integer pence. Dates are calendar dates in Europe/London.

ALTER TABLE parties ADD COLUMN IF NOT EXISTS date_of_birth date;
ALTER TABLE parties ADD COLUMN IF NOT EXISTS preferred_language text;

ALTER TABLE repairs ADD COLUMN IF NOT EXISTS sla_due_on date;
ALTER TABLE repairs ADD COLUMN IF NOT EXISTS escalated_at timestamptz;
ALTER TABLE repairs ADD COLUMN IF NOT EXISTS approval_limit_pence integer NOT NULL DEFAULT 50000;

ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS visit_on date;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS cost_pence integer;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS evidence_note text;
ALTER TABLE work_orders ADD COLUMN IF NOT EXISTS completed_on date;

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS board_column text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS sla_due_on date;

CREATE TABLE property_profiles (
  property_id uuid PRIMARY KEY REFERENCES properties(id),
  status text NOT NULL CHECK (status IN (
    'prospect', 'onboarding', 'available', 'reserved', 'let', 'let_utilities', 'void', 'handback', 'archived'
  )),
  bills_included boolean NOT NULL DEFAULT false,
  ground_floor boolean NOT NULL DEFAULT false,
  key_safe text,
  features text NOT NULL DEFAULT '',
  suitability text NOT NULL DEFAULT '',
  office text NOT NULL DEFAULT 'London',
  soft_sell_until date,
  live_on date,
  marketing_ready boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE property_status_history (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  from_status text,
  to_status text NOT NULL,
  reason text NOT NULL,
  actor_id uuid REFERENCES accounts(id),
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE councils (
  id uuid PRIMARY KEY,
  name text NOT NULL UNIQUE,
  borough text NOT NULL,
  billing_email text,
  booking_email text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE council_contacts (
  id uuid PRIMARY KEY,
  council_id uuid NOT NULL REFERENCES councils(id),
  display_name text NOT NULL,
  role text NOT NULL,
  email text,
  phone text,
  escalation boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE council_rates (
  id uuid PRIMARY KEY,
  council_id uuid NOT NULL REFERENCES councils(id),
  beds integer NOT NULL,
  nightly_rate_pence integer NOT NULL CHECK (nightly_rate_pence >= 0),
  starts_on date NOT NULL,
  ends_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE council_requirements (
  id uuid PRIMARY KEY,
  council_id uuid NOT NULL REFERENCES councils(id),
  kind text NOT NULL CHECK (kind IN ('booking', 'billing', 'documentation')),
  detail text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE availability_snapshots (
  id uuid PRIMARY KEY,
  generated_on date NOT NULL,
  generated_by uuid REFERENCES accounts(id),
  borough text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE availability_lines (
  id uuid PRIMARY KEY,
  snapshot_id uuid NOT NULL REFERENCES availability_snapshots(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  status text NOT NULL,
  beds integer NOT NULL,
  features text NOT NULL,
  compliance_ok boolean NOT NULL,
  nightly_rate_pence integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reservations (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  council_id uuid REFERENCES councils(id),
  reserved_on date NOT NULL,
  expires_on date NOT NULL,
  status text NOT NULL CHECK (status IN ('held', 'released', 'converted')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_held_reservation
  ON reservations (property_id)
  WHERE status = 'held';

CREATE TABLE booking_forms (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  council_id uuid REFERENCES councils(id),
  booking_id uuid REFERENCES bookings(id),
  reference text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('sent', 'received', 'incomplete', 'accepted', 'rejected')),
  household_size integer,
  received_on date,
  missing_fields text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE booking_form_members (
  id uuid PRIMARY KEY,
  form_id uuid NOT NULL REFERENCES booking_forms(id),
  display_name text NOT NULL,
  date_of_birth date NOT NULL,
  relationship text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE occupancy_events (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  booking_id uuid REFERENCES bookings(id),
  placement_id uuid REFERENCES placements(id),
  kind text NOT NULL CHECK (kind IN ('check_in', 'check_out', 'language')),
  happened_on date NOT NULL,
  preferred_language text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE voids (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  booking_id uuid REFERENCES bookings(id),
  notice_source text NOT NULL,
  notice_on date NOT NULL,
  council_confirmed boolean NOT NULL DEFAULT false,
  departed_on date,
  target_ready_on date,
  ready_on date,
  status text NOT NULL CHECK (status IN ('draft', 'open', 'works', 'ready', 'closed')),
  delay_reason text,
  repair_delay_days integer NOT NULL DEFAULT 0,
  cost_pence integer NOT NULL DEFAULT 0,
  manager_signed_off boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_open_void
  ON voids (property_id)
  WHERE status IN ('draft', 'open', 'works', 'ready');

CREATE TABLE void_tasks (
  id uuid PRIMARY KEY,
  void_id uuid NOT NULL REFERENCES voids(id),
  title text NOT NULL,
  due_on date,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  owner_account_id uuid REFERENCES accounts(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE handbacks (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  agreement_id uuid REFERENCES landlord_agreements(id),
  agreed_on date,
  status text NOT NULL CHECK (status IN ('planned', 'in_progress', 'blocked', 'complete')),
  open_finance boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE handback_items (
  id uuid PRIMARY KEY,
  handback_id uuid NOT NULL REFERENCES handbacks(id),
  title text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE utility_providers (
  id uuid PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('gas', 'electricity', 'water', 'council_tax')),
  name text NOT NULL,
  phone text,
  email text,
  preferred boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE property_utilities (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  provider_id uuid NOT NULL REFERENCES utility_providers(id),
  account_reference text,
  responsible text NOT NULL CHECK (responsible IN ('fusion', 'occupier', 'landlord')),
  bills_paid_note text,
  started_on date,
  ended_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE meter_readings (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  utility_kind text NOT NULL CHECK (utility_kind IN ('gas', 'electricity', 'water')),
  reading_value text NOT NULL,
  taken_on date NOT NULL,
  source text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE landlord_grades (
  id uuid PRIMARY KEY,
  party_id uuid NOT NULL REFERENCES parties(id),
  grade text NOT NULL CHECK (grade IN ('red', 'amber', 'green')),
  reason text NOT NULL,
  graded_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE complaints (
  id uuid PRIMARY KEY,
  party_id uuid REFERENCES parties(id),
  property_id uuid REFERENCES properties(id),
  reference text NOT NULL UNIQUE,
  summary text NOT NULL,
  status text NOT NULL CHECK (status IN ('open', 'investigating', 'closed')),
  opened_on date NOT NULL,
  closed_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE landlord_ledger (
  id uuid PRIMARY KEY,
  party_id uuid NOT NULL REFERENCES parties(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  period_start date NOT NULL,
  period_end date NOT NULL,
  days integer NOT NULL,
  daily_rate_pence integer NOT NULL,
  amount_pence integer NOT NULL,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE keys_held (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  label text NOT NULL,
  location text NOT NULL,
  holder text NOT NULL,
  updated_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE diary_events (
  id uuid PRIMARY KEY,
  property_id uuid REFERENCES properties(id),
  kind text NOT NULL,
  title text NOT NULL,
  starts_on date NOT NULL,
  owner_account_id uuid REFERENCES accounts(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE communication_log (
  id uuid PRIMARY KEY,
  party_id uuid REFERENCES parties(id),
  property_id uuid REFERENCES properties(id),
  channel text NOT NULL CHECK (channel IN ('call', 'email', 'sms', 'note')),
  body text NOT NULL,
  language text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notices (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  booking_id uuid REFERENCES bookings(id),
  kind text NOT NULL,
  received_on date NOT NULL,
  ends_on date,
  council_confirmed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rent_reviews (
  id uuid PRIMARY KEY,
  agreement_id uuid NOT NULL REFERENCES landlord_agreements(id),
  due_on date NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'in_progress', 'agreed')),
  proposed_pence integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION booking_form_age(dob date, on_day date) RETURNS integer
LANGUAGE sql IMMUTABLE AS $$
  SELECT date_part('year', age(on_day, dob))::integer
$$;
