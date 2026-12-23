-- Fictional December 2026 office CRM records.

SELECT set_config('app.role', 'system', false);

UPDATE parties SET date_of_birth = '1991-04-12', preferred_language = 'English' WHERE id = '11111111-1111-4111-8111-111111111105';
UPDATE parties SET date_of_birth = '1988-09-03', preferred_language = 'English' WHERE id = '11111111-1111-4111-8111-111111111106';
UPDATE parties SET date_of_birth = '1994-01-22', preferred_language = 'Somali' WHERE id = '11111111-1111-4111-8111-111111111107';

INSERT INTO properties (id, reference, address_line, borough, postcode, property_type, beds, access_notes, manager_account_id, source_reference) VALUES
  ('22222222-2222-4222-8222-222222222205', 'FL-1045', '19 Oak Lane', 'Harrow', 'HA2 6JK', 'house', 3, 'Void works in progress. Keys in the office.', '33333333-3333-4333-8333-333333333302', 'seed'),
  ('22222222-2222-4222-8222-222222222206', 'FL-1046', '5 Birch Court', 'Brent', 'HA0 1LM', 'flat', 2, 'Reserved pending council booking form.', '33333333-3333-4333-8333-333333333303', 'seed');

INSERT INTO property_parties (id, property_id, party_id, role, started_on) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111102', 'primary_landlord', '2025-01-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111103', 'primary_landlord', '2026-11-01');

INSERT INTO role_grants (id, account_id, role, team, scope_type, scope_id, starts_on) VALUES
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333302', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222205', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333303', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222206', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222205', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222206', '2024-01-01');

INSERT INTO property_profiles (property_id, status, bills_included, ground_floor, key_safe, features, suitability, office, live_on, marketing_ready) VALUES
  ('22222222-2222-4222-8222-222222222201', 'let', false, false, 'Office holds two sets', 'Garden, parking', 'Family of four', 'London', '2025-04-01', true),
  ('22222222-2222-4222-8222-222222222202', 'let', true, false, 'Key safe 4412', 'Bills included, near station', 'Family of four', 'London', '2024-02-01', true),
  ('22222222-2222-4222-8222-222222222203', 'let_utilities', true, true, 'Concierge', 'Ground floor, step-free', 'Two adults', 'London', '2025-07-01', true),
  ('22222222-2222-4222-8222-222222222204', 'available', false, false, 'Key safe 2291', 'Two bedrooms, garden', 'Small family', 'London', '2026-12-01', true),
  ('22222222-2222-4222-8222-222222222205', 'void', false, false, 'Office', 'Three bedrooms', 'Family of five', 'London', '2025-01-01', false),
  ('22222222-2222-4222-8222-222222222206', 'reserved', false, true, 'Key safe 1180', 'Ground floor flat', 'Two adults', 'London', '2026-11-15', true);

INSERT INTO property_status_history (id, property_id, from_status, to_status, reason, actor_id) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222204', 'onboarding', 'available', 'Made live for the council availability list.', '33333333-3333-4333-8333-333333333301'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', 'let', 'void', 'Household departed. Void works opened.', '33333333-3333-4333-8333-333333333302'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222206', 'available', 'reserved', 'Held for Brent pending the booking form.', '33333333-3333-4333-8333-333333333303');

INSERT INTO councils (id, name, borough, billing_email, booking_email, notes) VALUES
  ('c1111111-1111-4111-8111-111111111101', 'Harrow', 'Harrow', 'harrow.billing@council.example', 'harrow.bookings@council.example', 'Needs photos and current certificates with the availability list.'),
  ('c1111111-1111-4111-8111-111111111102', 'Hillingdon', 'Hillingdon', 'hillingdon.billing@council.example', 'hillingdon.bookings@council.example', 'Booking form must list every household member.'),
  ('c1111111-1111-4111-8111-111111111103', 'Brent', 'Brent', 'brent.billing@council.example', 'brent.bookings@council.example', 'Prefers ground-floor homes where requested.'),
  ('c1111111-1111-4111-8111-111111111104', 'Barnet', 'Barnet', 'barnet.billing@council.example', 'barnet.bookings@council.example', 'Availability list filtered to Barnet stock.');

INSERT INTO council_contacts (id, council_id, display_name, role, email, phone, escalation) VALUES
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111101', 'Priya Shah', 'Allocations officer', 'priya.shah@harrow.example', '020 8000 1101', false),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111101', 'Owen Clarke', 'Escalation', 'owen.clarke@harrow.example', '020 8000 1102', true),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111103', 'Leila Grant', 'Allocations officer', 'leila.grant@brent.example', '020 8000 1301', false);

INSERT INTO council_rates (id, council_id, beds, nightly_rate_pence, starts_on) VALUES
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111101', 3, 8500, '2026-04-01'),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111102', 3, 7900, '2026-04-01'),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111103', 2, 9500, '2026-04-01'),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111104', 2, 7200, '2026-04-01');

INSERT INTO council_requirements (id, council_id, kind, detail) VALUES
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111101', 'booking', 'Completed booking form with dates of birth for every occupant.'),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111101', 'documentation', 'Gas, electrical and EPC certificates attached to the offer.'),
  (gen_random_uuid(), 'c1111111-1111-4111-8111-111111111103', 'billing', 'Nightly rate confirmed on the booking before occupancy billing starts.');

INSERT INTO reservations (id, property_id, council_id, reserved_on, expires_on, status, notes) VALUES
  ('d1111111-1111-4111-8111-111111111201', '22222222-2222-4222-8222-222222222206', 'c1111111-1111-4111-8111-111111111103', '2026-12-15', '2026-12-22', 'held', 'Soft-sold to Brent while the booking form is outstanding.');

INSERT INTO booking_forms (id, property_id, council_id, reference, status, household_size, received_on, missing_fields) VALUES
  ('d1111111-1111-4111-8111-111111111301', '22222222-2222-4222-8222-222222222206', 'c1111111-1111-4111-8111-111111111103', 'BF-441', 'incomplete', 2, '2026-12-16', 'Photo ID for the lead occupant');

INSERT INTO booking_form_members (id, form_id, display_name, date_of_birth, relationship) VALUES
  (gen_random_uuid(), 'd1111111-1111-4111-8111-111111111301', 'Morgan Hale', '1986-06-18', 'lead'),
  (gen_random_uuid(), 'd1111111-1111-4111-8111-111111111301', 'Riley Hale', '2014-03-09', 'child');

INSERT INTO voids (id, property_id, notice_source, notice_on, council_confirmed, departed_on, target_ready_on, status, delay_reason, repair_delay_days, cost_pence, manager_signed_off) VALUES
  ('d1111111-1111-4111-8111-111111111401', '22222222-2222-4222-8222-222222222205', 'Council booking-end email', '2026-11-28', true, '2026-12-08', '2026-12-22', 'works', 'Kitchen repair waiting on parts', 6, 42000, false);

INSERT INTO void_tasks (id, void_id, title, due_on, status, owner_account_id) VALUES
  (gen_random_uuid(), 'd1111111-1111-4111-8111-111111111401', 'Check-out inspection', '2026-12-08', 'done', '33333333-3333-4333-8333-333333333302'),
  (gen_random_uuid(), 'd1111111-1111-4111-8111-111111111401', 'Kitchen repair', '2026-12-20', 'open', '33333333-3333-4333-8333-333333333302'),
  (gen_random_uuid(), 'd1111111-1111-4111-8111-111111111401', 'Compliance check before release', '2026-12-21', 'open', '33333333-3333-4333-8333-333333333304');

INSERT INTO utility_providers (id, kind, name, phone, email, preferred) VALUES
  ('e1111111-1111-4111-8111-111111111501', 'gas', 'Fusion preferred gas', '0800 111 2001', 'gas@supplier.example', true),
  ('e1111111-1111-4111-8111-111111111502', 'electricity', 'Fusion preferred electricity', '0800 111 2002', 'power@supplier.example', true),
  ('e1111111-1111-4111-8111-111111111503', 'water', 'Thames Water', '0800 111 2003', 'water@supplier.example', true),
  ('e1111111-1111-4111-8111-111111111504', 'council_tax', 'Harrow Council Tax', '020 8000 1401', 'counciltax@harrow.example', false);

INSERT INTO property_utilities (id, property_id, provider_id, account_reference, responsible, bills_paid_note, started_on) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222201', 'e1111111-1111-4111-8111-111111111501', 'GAS-1041', 'occupier', 'Read only: occupier account opened.', '2026-10-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222202', 'e1111111-1111-4111-8111-111111111502', 'PWR-1042', 'fusion', 'Bills included. Fusion remains the account holder.', '2026-11-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222204', 'e1111111-1111-4111-8111-111111111504', 'CTX-1044', 'fusion', 'Vacant home. Fusion is the council tax contact.', '2026-12-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', 'e1111111-1111-4111-8111-111111111501', 'GAS-1045', 'fusion', 'Reverted to Fusion after move-out.', '2026-12-08');

INSERT INTO meter_readings (id, property_id, utility_kind, reading_value, taken_on, source) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222201', 'gas', '18442', '2026-10-01', 'Check-in report'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', 'gas', '9021', '2026-12-08', 'Check-out report');

INSERT INTO landlord_grades (id, party_id, grade, reason, graded_on) VALUES
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111101', 'green', 'Replies to repair access within one working day.', '2026-12-01'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111102', 'amber', 'Slow to approve void works over £500.', '2026-12-10'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111103', 'green', 'Certificates supplied before the renewal reminder.', '2026-12-01');

INSERT INTO complaints (id, party_id, property_id, reference, summary, status, opened_on) VALUES
  ('f1111111-1111-4111-8111-111111111601', '11111111-1111-4111-8111-111111111102', '22222222-2222-4222-8222-222222222205', 'CMP-18', 'Landlord queried the void repair delay.', 'investigating', '2026-12-14');

INSERT INTO landlord_ledger (id, party_id, property_id, period_start, period_end, days, daily_rate_pence, amount_pence, note) VALUES
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111103', '22222222-2222-4222-8222-222222222204', '2026-12-01', '2026-12-16', 15, 4839, 72585, 'Part month at the December daily rate, 31 days in the month.');

INSERT INTO keys_held (id, property_id, label, location, holder, updated_on) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222204', 'Front door set A', 'Office cabinet', 'Theo Marsh', '2026-12-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', 'Void set', 'Office cabinet', 'Maya Patel', '2026-12-08');

INSERT INTO diary_events (id, property_id, kind, title, starts_on, owner_account_id) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222201', 'inspection', 'Cedar Road inspection', '2026-12-18', '33333333-3333-4333-8333-333333333302'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222205', 'void', 'Oak Lane void review', '2026-12-17', '33333333-3333-4333-8333-333333333302'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222202', 'renewal', 'Willow Close 30-day lease reminder window', '2027-01-01', '33333333-3333-4333-8333-333333333303');

INSERT INTO communication_log (id, party_id, property_id, channel, body, language) VALUES
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111107', '22222222-2222-4222-8222-222222222203', 'sms', 'Inspection reminder drafted in the occupier language. Staging only.', 'Somali'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222201', 'call', 'Landlord confirmed access for the tap repair.', 'English');

INSERT INTO notices (id, property_id, booking_id, kind, received_on, ends_on, council_confirmed) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222202', '55555555-5555-4555-8555-555555555502', 'booking_end', '2026-12-10', '2027-01-15', false);

INSERT INTO rent_reviews (id, agreement_id, due_on, status, proposed_pence) VALUES
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444402', '2027-01-01', 'pending', 176000);

INSERT INTO tasks (id, property_id, kind, title, priority, due_on, owner_account_id, status, reason, source_type, board_column) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa07', '22222222-2222-4222-8222-222222222205', 'void', 'Oak Lane still void at 7 days', 'Urgent', '2026-12-15', '33333333-3333-4333-8333-333333333302', 'open', 'Seven days after departure the home is still void.', 'void', 'void'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa08', '22222222-2222-4222-8222-222222222206', 'booking', 'Brent booking form outstanding', 'Review', '2026-12-18', '33333333-3333-4333-8333-333333333303', 'open', 'Reservation held. Second date of birth is missing.', 'booking_form', 'allocations');

UPDATE repairs SET sla_due_on = '2026-12-18', approval_limit_pence = 50000 WHERE id = '88888888-8888-4888-8888-888888888801';

INSERT INTO work_orders (id, repair_id, contractor_party_id, status, visit_on, cost_pence, evidence_note) VALUES
  (gen_random_uuid(), '88888888-8888-4888-8888-888888888801', NULL, 'assigned', '2026-12-18', 8500, 'Before photo requested. Cost is under the £500 approval line.');

INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body, state) VALUES
  ('seed-availability-barnet', 'staging', 'barnet.bookings@council.example', 'Availability list for Barnet', '3 Maple Way is available. Staging only. No email was sent.', 'pending'),
  ('seed-void-7-oak', 'staging', 'head-of-pm@fusionlets.example', 'Void still open at 7 days: 19 Oak Lane', 'Escalate to Head of Property Management. Staging only.', 'pending');

SELECT set_config('app.role', '', false);
