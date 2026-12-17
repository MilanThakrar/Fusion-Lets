-- Row-level security for the application role. Superuser (migrations and seed) bypasses it.
-- The app sets app.account_id and app.role, then SET LOCAL ROLE fusion_app.

CREATE ROLE fusion_app NOLOGIN;

GRANT USAGE ON SCHEMA public TO fusion_app;

CREATE OR REPLACE FUNCTION app_account() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.account_id', true), '')::uuid
$$;

CREATE OR REPLACE FUNCTION app_role_list() RETURNS text[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(array_agg(g.role), ARRAY[]::text[])
  FROM role_grants g
  WHERE g.account_id = app_account()
    AND g.revoked_at IS NULL
    AND g.starts_on <= CURRENT_DATE
    AND (g.ends_on IS NULL OR g.ends_on >= CURRENT_DATE)
$$;

CREATE OR REPLACE FUNCTION app_has_any(roles text[]) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT app_role_list() && roles
$$;

CREATE OR REPLACE FUNCTION app_party() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT party_id FROM accounts WHERE id = app_account()
$$;

CREATE OR REPLACE FUNCTION app_can_property(pid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    app_has_any(ARRAY['administrator', 'management', 'billing', 'finance_approver'])
    OR EXISTS (
      SELECT 1 FROM role_grants g
      WHERE g.account_id = app_account()
        AND g.role IN ('property_manager', 'compliance')
        AND g.revoked_at IS NULL
        AND g.scope_id = pid
        AND g.starts_on <= CURRENT_DATE
        AND (g.ends_on IS NULL OR g.ends_on >= CURRENT_DATE)
    )
    OR EXISTS (
      SELECT 1 FROM property_parties pp
      WHERE pp.property_id = pid
        AND pp.party_id = app_party()
        AND pp.role IN ('primary_landlord', 'owner')
        AND pp.ended_on IS NULL
    )
    OR EXISTS (
      SELECT 1
      FROM placement_members m
      JOIN placements pl ON pl.id = m.placement_id
      WHERE pl.property_id = pid
        AND m.party_id = app_party()
        AND pl.departed_on IS NULL
        AND pl.archived_at IS NULL
        AND m.ended_on IS NULL
    )
$$;

GRANT SELECT, INSERT, UPDATE ON
  parties, contact_methods, relationships, accounts, sessions, role_grants, invitations,
  password_resets, mfa_challenges, properties, property_parties, landlord_agreements,
  agreement_parties, rent_periods, lease_extensions, bookings, booking_rates, placements, placement_members,
  enquiries, interactions, duplicate_candidates, documents, document_versions, document_links,
  document_grants, requirements, certificates, tasks, inspections, repairs, repair_events,
  work_orders, household_notes, payables, invoices, charge_lines, payments, allocations,
  adjustments, change_requests, audit_events, notification_outbox
TO fusion_app;

-- Column-level: the app role cannot read password hashes or MFA secrets.
REVOKE SELECT ON accounts FROM fusion_app;
GRANT SELECT (id, party_id, email, display_name, kind, mfa_enabled, status, version, archived_at, created_at, updated_at)
  ON accounts TO fusion_app;
GRANT UPDATE (status, updated_at, version, archived_at) ON accounts TO fusion_app;

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY properties_rw ON properties FOR ALL TO fusion_app
  USING (app_can_property(id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE placements ENABLE ROW LEVEL SECURITY;
CREATE POLICY placements_rw ON placements FOR ALL TO fusion_app
  USING (app_can_property(property_id) AND NOT app_has_any(ARRAY['billing', 'finance_approver', 'management']))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE placement_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY members_select ON placement_members FOR SELECT TO fusion_app
  USING (
    EXISTS (
      SELECT 1 FROM placements pl
      WHERE pl.id = placement_members.placement_id
        AND (
          (
            app_has_any(ARRAY['administrator', 'property_manager'])
            AND app_can_property(pl.property_id)
          )
          OR placement_members.party_id = app_party()
        )
    )
  );

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY documents_select ON documents FOR SELECT TO fusion_app
  USING (
    (
      audience = 'staff' OR audience = 'council'
    ) AND app_has_any(ARRAY['administrator', 'property_manager', 'compliance'])
      AND (property_id IS NULL OR app_can_property(property_id))
    OR (
      audience = 'owner'
      AND (
        app_has_any(ARRAY['administrator', 'property_manager'])
        OR EXISTS (
          SELECT 1 FROM document_grants g
          WHERE g.document_id = documents.id
            AND g.party_id = app_party()
            AND (g.ends_on IS NULL OR g.ends_on >= CURRENT_DATE)
        )
      )
    )
    OR (
      audience = 'resident'
      AND (
        app_has_any(ARRAY['administrator', 'property_manager'])
        OR EXISTS (
          SELECT 1 FROM document_grants g
          JOIN placements pl ON pl.property_id = documents.property_id
          WHERE g.document_id = documents.id
            AND g.party_id = app_party()
            AND pl.departed_on IS NULL
            AND (g.ends_on IS NULL OR g.ends_on >= CURRENT_DATE)
        )
      )
    )
  );

ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY versions_select ON document_versions FOR SELECT TO fusion_app
  USING (
    scan_state = 'clean'
    AND EXISTS (SELECT 1 FROM documents d WHERE d.id = document_id)
  );

ALTER TABLE household_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY notes_select ON household_notes FOR SELECT TO fusion_app
  USING (
    app_has_any(ARRAY['administrator', 'property_manager'])
    AND EXISTS (
      SELECT 1 FROM placements pl
      WHERE pl.id = household_notes.placement_id
        AND app_can_property(pl.property_id)
    )
  );

ALTER TABLE repairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE repairs ENABLE ROW LEVEL SECURITY;
CREATE POLICY repairs_select ON repairs FOR SELECT TO fusion_app
  USING (
    (
      app_has_any(ARRAY['administrator', 'property_manager'])
      AND app_can_property(property_id)
    )
    OR (
      app_has_any(ARRAY['landlord'])
      AND app_can_property(property_id)
    )
    OR reporter_party_id = app_party()
  );

ALTER TABLE repair_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE repair_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY repair_events_select ON repair_events FOR SELECT TO fusion_app
  USING (
    (
      visibility = 'resident'
      AND (
        app_has_any(ARRAY['administrator', 'property_manager'])
        OR EXISTS (
          SELECT 1 FROM repairs r
          WHERE r.id = repair_events.repair_id
            AND r.reporter_party_id = app_party()
        )
      )
    )
    OR (
      visibility = 'staff'
      AND app_has_any(ARRAY['administrator', 'property_manager'])
    )
    OR (
      visibility = 'restricted'
      AND app_has_any(ARRAY['administrator'])
    )
  );

ALTER TABLE payables ENABLE ROW LEVEL SECURITY;
ALTER TABLE payables ENABLE ROW LEVEL SECURITY;
CREATE POLICY payables_select ON payables FOR SELECT TO fusion_app
  USING (
    app_has_any(ARRAY['administrator', 'billing', 'finance_approver', 'management'])
    OR (
      app_has_any(ARRAY['landlord'])
      AND app_can_property(property_id)
    )
  );

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY invoices_select ON invoices FOR SELECT TO fusion_app
  USING (app_has_any(ARRAY['administrator', 'billing', 'finance_approver', 'management']));

ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY enquiries_select ON enquiries FOR SELECT TO fusion_app
  USING (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE role_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY grants_select ON role_grants FOR SELECT TO fusion_app
  USING (account_id = app_account() OR app_has_any(ARRAY['administrator']));
CREATE POLICY grants_write ON role_grants FOR INSERT TO fusion_app
  WITH CHECK (current_setting('app.role', true) = 'administrator');

GRANT fusion_app TO CURRENT_USER;
