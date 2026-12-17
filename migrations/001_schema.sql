-- Fusion Lets development schema. Standard PostgreSQL. Amounts are integer pence.
-- Dates are calendar dates. Booking and placement ranges are half-open [start, departure).

CREATE TABLE parties (
  id uuid PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('person', 'organisation')),
  display_name text NOT NULL,
  organisation_role text CHECK (organisation_role IN ('landlord', 'agent', 'council', 'occupier', 'contractor', 'prospect')),
  source_reference text,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contact_methods (
  id uuid PRIMARY KEY,
  party_id uuid NOT NULL REFERENCES parties(id),
  method text NOT NULL CHECK (method IN ('email', 'phone')),
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE relationships (
  id uuid PRIMARY KEY,
  from_party_id uuid NOT NULL REFERENCES parties(id),
  to_party_id uuid NOT NULL REFERENCES parties(id),
  kind text NOT NULL,
  started_on date NOT NULL,
  ended_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE accounts (
  id uuid PRIMARY KEY,
  party_id uuid REFERENCES parties(id),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('staff', 'landlord', 'occupier')),
  mfa_secret text,
  mfa_enabled boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'disabled')),
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id uuid PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES accounts(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE role_grants (
  id uuid PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES accounts(id),
  role text NOT NULL CHECK (role IN (
    'landlord', 'occupier', 'property_manager', 'compliance', 'billing',
    'finance_approver', 'management', 'administrator'
  )),
  team text,
  scope_type text NOT NULL DEFAULT 'global',
  scope_id uuid,
  starts_on date NOT NULL,
  ends_on date,
  revoked_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invitations (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  role text NOT NULL,
  party_id uuid NOT NULL REFERENCES parties(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE password_resets (
  id uuid PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES accounts(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mfa_challenges (
  id uuid PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES accounts(id),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE properties (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  address_line text NOT NULL,
  unit_label text,
  borough text NOT NULL,
  postcode text NOT NULL,
  property_type text NOT NULL,
  beds integer NOT NULL CHECK (beds >= 0),
  access_notes text,
  manager_account_id uuid REFERENCES accounts(id),
  source_reference text,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE property_parties (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  party_id uuid NOT NULL REFERENCES parties(id),
  role text NOT NULL CHECK (role IN ('primary_landlord', 'owner', 'agent')),
  started_on date NOT NULL,
  ended_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_current_primary_landlord
  ON property_parties (property_id)
  WHERE role = 'primary_landlord' AND ended_on IS NULL;

CREATE TABLE landlord_agreements (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  reference text NOT NULL UNIQUE,
  signed_on date,
  term_months integer NOT NULL,
  starts_on date NOT NULL,
  finish_on date NOT NULL,
  finish_exclusive date NOT NULL,
  rent_start date NOT NULL,
  notice_days integer NOT NULL DEFAULT 60,
  break_on date,
  renewal_decision text,
  monthly_rent_pence integer NOT NULL CHECK (monthly_rent_pence >= 0),
  source_reference text,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (finish_exclusive = finish_on + 1),
  CHECK (finish_on >= starts_on)
);

CREATE TABLE agreement_parties (
  id uuid PRIMARY KEY,
  agreement_id uuid NOT NULL REFERENCES landlord_agreements(id),
  party_id uuid NOT NULL REFERENCES parties(id),
  role text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rent_periods (
  id uuid PRIMARY KEY,
  agreement_id uuid NOT NULL REFERENCES landlord_agreements(id),
  starts_on date NOT NULL,
  ends_on date,
  monthly_rent_pence integer NOT NULL CHECK (monthly_rent_pence >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE lease_extensions (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  agreement_id uuid NOT NULL REFERENCES landlord_agreements(id),
  starts_on date NOT NULL,
  finish_exclusive date NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  reference text NOT NULL UNIQUE,
  council_name text NOT NULL,
  starts_on date NOT NULL,
  departs_on date NOT NULL,
  nightly_rate_pence integer NOT NULL CHECK (nightly_rate_pence >= 0),
  confirmed_on date,
  source_reference text,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (departs_on > starts_on)
);

CREATE TABLE booking_rates (
  id uuid PRIMARY KEY,
  booking_id uuid NOT NULL REFERENCES bookings(id),
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  nightly_rate_pence integer NOT NULL CHECK (nightly_rate_pence >= 0),
  rate_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on > starts_on)
);

CREATE TABLE placements (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  booking_id uuid REFERENCES bookings(id),
  starts_on date NOT NULL,
  departed_on date,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (departed_on IS NULL OR departed_on > starts_on)
);

CREATE UNIQUE INDEX one_current_household
  ON placements (property_id)
  WHERE departed_on IS NULL AND archived_at IS NULL;

CREATE TABLE placement_members (
  id uuid PRIMARY KEY,
  placement_id uuid NOT NULL REFERENCES placements(id),
  party_id uuid NOT NULL REFERENCES parties(id),
  started_on date NOT NULL,
  ended_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE enquiries (
  id uuid PRIMARY KEY,
  request_id text NOT NULL UNIQUE,
  source text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  assigned_team text NOT NULL,
  contact_name text,
  email text,
  phone text,
  payload jsonb NOT NULL,
  party_id uuid REFERENCES parties(id),
  property_id uuid REFERENCES properties(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE interactions (
  id uuid PRIMARY KEY,
  enquiry_id uuid REFERENCES enquiries(id),
  party_id uuid REFERENCES parties(id),
  property_id uuid REFERENCES properties(id),
  kind text NOT NULL CHECK (kind IN ('call', 'email', 'note')),
  body text NOT NULL,
  follow_up_on date,
  owner_account_id uuid REFERENCES accounts(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE duplicate_candidates (
  id uuid PRIMARY KEY,
  left_party_id uuid NOT NULL REFERENCES parties(id),
  right_party_id uuid NOT NULL REFERENCES parties(id),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'merged')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documents (
  id uuid PRIMARY KEY,
  property_id uuid REFERENCES properties(id),
  title text NOT NULL,
  audience text NOT NULL CHECK (audience IN ('owner', 'resident', 'staff', 'council')),
  source_reference text,
  version integer NOT NULL DEFAULT 1,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE document_versions (
  id uuid PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES documents(id),
  version_no integer NOT NULL,
  storage_key text,
  checksum text,
  content_type text,
  byte_size integer,
  scan_state text NOT NULL CHECK (scan_state IN ('pending', 'clean', 'rejected', 'quarantined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, version_no)
);

CREATE TABLE document_links (
  id uuid PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES documents(id),
  parent_type text NOT NULL,
  parent_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE document_grants (
  id uuid PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES documents(id),
  party_id uuid NOT NULL REFERENCES parties(id),
  starts_on date NOT NULL,
  ends_on date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE requirements (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  kind text NOT NULL CHECK (kind IN ('gas', 'electrical', 'epc', 'licence')),
  mandatory boolean NOT NULL DEFAULT true,
  applicability text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE certificates (
  id uuid PRIMARY KEY,
  requirement_id uuid NOT NULL REFERENCES requirements(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  document_id uuid REFERENCES documents(id),
  kind text NOT NULL,
  issued_on date,
  expires_on date,
  status text NOT NULL CHECK (status IN ('unknown', 'missing', 'rejected', 'expired', 'current', 'pending_review', 'superseded')),
  review_status text NOT NULL DEFAULT 'accepted' CHECK (review_status IN ('pending', 'accepted', 'rejected')),
  superseded_by uuid,
  version_no integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY,
  property_id uuid REFERENCES properties(id),
  kind text NOT NULL,
  title text NOT NULL,
  priority text NOT NULL,
  due_on date,
  owner_account_id uuid REFERENCES accounts(id),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  reason text NOT NULL,
  source_type text,
  source_id uuid,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inspections (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  due_on date NOT NULL,
  completed_on date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE repairs (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  property_id uuid NOT NULL REFERENCES properties(id),
  placement_id uuid REFERENCES placements(id),
  reporter_party_id uuid REFERENCES parties(id),
  title text NOT NULL,
  room text,
  priority text NOT NULL,
  due_on date,
  access_notes text,
  status text NOT NULL CHECK (status IN ('open', 'assigned', 'closed', 'reopened')),
  responsibility text,
  approval_status text,
  cost_pence integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE repair_events (
  id uuid PRIMARY KEY,
  repair_id uuid NOT NULL REFERENCES repairs(id),
  body text NOT NULL,
  visibility text NOT NULL CHECK (visibility IN ('resident', 'staff', 'restricted')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE work_orders (
  id uuid PRIMARY KEY,
  repair_id uuid NOT NULL REFERENCES repairs(id),
  contractor_party_id uuid REFERENCES parties(id),
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE household_notes (
  id uuid PRIMARY KEY,
  placement_id uuid NOT NULL REFERENCES placements(id),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE payables (
  id uuid PRIMARY KEY,
  agreement_id uuid NOT NULL REFERENCES landlord_agreements(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  period_start date NOT NULL,
  period_end date NOT NULL,
  amount_pence integer NOT NULL,
  status text NOT NULL CHECK (status IN ('forecast', 'draft', 'issued', 'paid', 'void')),
  due_on date,
  source_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invoices (
  id uuid PRIMARY KEY,
  booking_id uuid REFERENCES bookings(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  period_start date NOT NULL,
  period_end date NOT NULL,
  amount_pence integer NOT NULL,
  status text NOT NULL CHECK (status IN ('forecast', 'draft', 'issued', 'void')),
  issued_at timestamptz,
  locked_at timestamptz,
  source_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE charge_lines (
  id uuid PRIMARY KEY,
  invoice_id uuid REFERENCES invoices(id),
  payable_id uuid REFERENCES payables(id),
  property_id uuid NOT NULL REFERENCES properties(id),
  period_start date NOT NULL,
  period_end date NOT NULL,
  rate_pence integer NOT NULL,
  nights integer NOT NULL,
  amount_pence integer NOT NULL,
  kind text NOT NULL,
  rate_key text NOT NULL,
  source_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  id uuid PRIMARY KEY,
  property_id uuid REFERENCES properties(id),
  amount_pence integer NOT NULL CHECK (amount_pence >= 0),
  paid_on date NOT NULL,
  reference text NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE allocations (
  id uuid PRIMARY KEY,
  payment_id uuid NOT NULL REFERENCES payments(id),
  payable_id uuid REFERENCES payables(id),
  invoice_id uuid REFERENCES invoices(id),
  amount_pence integer NOT NULL CHECK (amount_pence > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE adjustments (
  id uuid PRIMARY KEY,
  invoice_id uuid REFERENCES invoices(id),
  payable_id uuid REFERENCES payables(id),
  amount_pence integer NOT NULL,
  reason text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  maker_account_id uuid NOT NULL REFERENCES accounts(id),
  checker_account_id uuid REFERENCES accounts(id),
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE change_requests (
  id uuid PRIMARY KEY,
  party_id uuid NOT NULL REFERENCES parties(id),
  kind text NOT NULL CHECK (kind IN ('bank', 'terms')),
  details text NOT NULL,
  status text NOT NULL DEFAULT 'pending_verification',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  at timestamptz NOT NULL DEFAULT now(),
  action text NOT NULL,
  object_type text NOT NULL,
  object_id uuid,
  summary text NOT NULL,
  correlation_key text
);

CREATE TABLE notification_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_key text NOT NULL UNIQUE,
  channel text NOT NULL DEFAULT 'staging',
  recipient text,
  subject text NOT NULL,
  body text NOT NULL,
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'sent', 'failed')),
  retry_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

-- Overlap control. btree_gist is not available in this PostgreSQL build, so a
-- constraint trigger is the transactional equivalent of an exclusion constraint.
CREATE OR REPLACE FUNCTION prevent_booking_overlap() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  covered boolean;
BEGIN
  IF NEW.archived_at IS NOT NULL THEN
    RETURN NEW;
  END IF;
  PERFORM 1 FROM properties WHERE id = NEW.property_id FOR UPDATE;
  IF EXISTS (
    SELECT 1 FROM bookings b
    WHERE b.property_id = NEW.property_id
      AND b.archived_at IS NULL
      AND b.id IS DISTINCT FROM NEW.id
      AND daterange(b.starts_on, b.departs_on, '[)') && daterange(NEW.starts_on, NEW.departs_on, '[)')
  ) THEN
    RAISE EXCEPTION 'booking dates overlap an existing stay' USING ERRCODE = '23P01';
  END IF;
  SELECT EXISTS (
    SELECT 1 FROM landlord_agreements a
    WHERE a.property_id = NEW.property_id
      AND a.archived_at IS NULL
      AND a.starts_on <= NEW.starts_on
      AND a.finish_exclusive >= NEW.departs_on
  ) OR EXISTS (
    SELECT 1 FROM lease_extensions e
    WHERE e.property_id = NEW.property_id
      AND e.starts_on <= NEW.starts_on
      AND e.finish_exclusive >= NEW.departs_on
  ) INTO covered;
  IF NOT covered THEN
    RAISE EXCEPTION 'booking extends beyond a valid lease' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER bookings_no_overlap
  BEFORE INSERT OR UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION prevent_booking_overlap();

CREATE OR REPLACE FUNCTION prevent_over_allocation() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  cap integer;
  used integer;
BEGIN
  IF NEW.invoice_id IS NOT NULL THEN
    SELECT amount_pence INTO cap FROM invoices WHERE id = NEW.invoice_id;
    SELECT COALESCE(SUM(amount_pence), 0) INTO used FROM allocations
      WHERE invoice_id = NEW.invoice_id AND id IS DISTINCT FROM NEW.id;
  ELSIF NEW.payable_id IS NOT NULL THEN
    SELECT amount_pence INTO cap FROM payables WHERE id = NEW.payable_id;
    SELECT COALESCE(SUM(amount_pence), 0) INTO used FROM allocations
      WHERE payable_id = NEW.payable_id AND id IS DISTINCT FROM NEW.id;
  ELSE
    RAISE EXCEPTION 'allocation needs an invoice or payable';
  END IF;
  IF used + NEW.amount_pence > cap THEN
    RAISE EXCEPTION 'allocation exceeds the open balance' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER allocations_no_overpay
  BEFORE INSERT OR UPDATE ON allocations
  FOR EACH ROW EXECUTE FUNCTION prevent_over_allocation();

CREATE OR REPLACE FUNCTION lock_issued_invoice() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'issued' AND (
    NEW.amount_pence IS DISTINCT FROM OLD.amount_pence
    OR NEW.period_start IS DISTINCT FROM OLD.period_start
    OR NEW.period_end IS DISTINCT FROM OLD.period_end
    OR NEW.status NOT IN ('issued', 'void')
  ) THEN
    RAISE EXCEPTION 'issued invoices are locked; use an authorised reversal' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER invoices_locked
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION lock_issued_invoice();

CREATE OR REPLACE FUNCTION guard_role_grant() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  actor text := current_setting('app.role', true);
BEGIN
  IF actor IN ('administrator', 'system') THEN
    RETURN NEW;
  END IF;
  IF (actor IS NULL OR actor = '') AND EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = current_user AND rolsuper
  ) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'staff roles cannot be self-assigned' USING ERRCODE = '42501';
END;
$$;

CREATE TRIGGER role_grants_guard
  BEFORE INSERT OR UPDATE ON role_grants
  FOR EACH ROW EXECUTE FUNCTION guard_role_grant();

CREATE OR REPLACE FUNCTION reject_bank_transfer() RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'bank transfers are disabled in this scope' USING ERRCODE = '0A000';
END;
$$;
