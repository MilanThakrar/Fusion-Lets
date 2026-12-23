-- Follow-up from Arthur keys, rent reviews, and the Trello repairs board.
-- Amounts are integer pence. Dates are calendar dates in Europe/London.

ALTER TABLE keys_held ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'held';
ALTER TABLE keys_held DROP CONSTRAINT IF EXISTS keys_held_status_check;
ALTER TABLE keys_held ADD CONSTRAINT keys_held_status_check
  CHECK (status IN ('held', 'checked_out', 'overdue', 'lost'));

CREATE TABLE IF NOT EXISTS landlord_recharges (
  id uuid PRIMARY KEY,
  property_id uuid NOT NULL REFERENCES properties(id),
  repair_id uuid REFERENCES repairs(id),
  amount_pence integer NOT NULL CHECK (amount_pence >= 0),
  reason text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft', 'raised', 'settled')),
  raised_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON landlord_recharges TO fusion_app;

ALTER TABLE landlord_recharges ENABLE ROW LEVEL SECURITY;
CREATE POLICY landlord_recharges_staff ON landlord_recharges FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager', 'billing', 'finance_approver']));

SELECT set_config('app.role', 'system', false);

UPDATE keys_held SET status = 'held' WHERE status IS NULL OR status = 'held';
UPDATE keys_held SET status = 'checked_out', holder = 'Contractor', location = 'With contractor'
WHERE property_id = '22222222-2222-4222-8222-222222222205' AND label = 'Void set';

INSERT INTO repairs (id, reference, property_id, placement_id, reporter_party_id, title, room, priority, due_on, access_notes, status, responsibility, approval_status, cost_pence, sla_due_on, approval_limit_pence)
SELECT '88888888-8888-4888-8888-888888888802', 'REP-205', '22222222-2222-4222-8222-222222222202', '66666666-6666-4666-8666-666666666602', NULL,
       'Gas safety certificate', 'Whole home', 'high', '2027-03-01', 'Landlord arranges the engineer.', 'open', 'Landlord', 'awaiting_finance', 62000, '2026-12-20', 50000
WHERE NOT EXISTS (SELECT 1 FROM repairs WHERE reference = 'REP-205');

INSERT INTO work_orders (id, repair_id, contractor_party_id, status, visit_on, cost_pence, evidence_note)
SELECT gen_random_uuid(), '88888888-8888-4888-8888-888888888802', NULL, 'pending', '2026-12-20', 62000,
       'Landlord responsibility. Cost is above the £500 approval line.'
WHERE NOT EXISTS (
  SELECT 1 FROM work_orders WHERE repair_id = '88888888-8888-4888-8888-888888888802'
);

INSERT INTO landlord_recharges (id, property_id, repair_id, amount_pence, reason, status, raised_on)
SELECT 'f1111111-1111-4111-8111-111111111701', '22222222-2222-4222-8222-222222222202', '88888888-8888-4888-8888-888888888802',
       62000, 'Landlord gas safety visit recharged after the certificate lapsed.', 'raised', '2026-12-16'
WHERE NOT EXISTS (SELECT 1 FROM landlord_recharges WHERE id = 'f1111111-1111-4111-8111-111111111701');

SELECT set_config('app.role', '', false);
