-- Fictional December 2026 records. Passwords are not stored here.
-- Sign-in hashes are applied at startup from the hosted environment.

SELECT set_config('app.role', 'system', false);

INSERT INTO parties (id, kind, display_name, organisation_role, source_reference) VALUES
  ('11111111-1111-4111-8111-111111111101', 'person', 'Amira Shah', 'landlord', 'seed'),
  ('11111111-1111-4111-8111-111111111102', 'person', 'Daniel Reed', 'landlord', 'seed'),
  ('11111111-1111-4111-8111-111111111103', 'person', 'Nina Walsh', 'landlord', 'seed'),
  ('11111111-1111-4111-8111-111111111104', 'person', 'Sam Green', 'prospect', 'seed'),
  ('11111111-1111-4111-8111-111111111105', 'person', 'Jordan Ellis', 'occupier', 'seed'),
  ('11111111-1111-4111-8111-111111111106', 'person', 'Alex Hill', 'occupier', 'seed'),
  ('11111111-1111-4111-8111-111111111107', 'person', 'Casey Lee', 'occupier', 'seed'),
  ('11111111-1111-4111-8111-111111111108', 'person', 'Sam Former', 'occupier', 'seed');

INSERT INTO contact_methods (id, party_id, method, value) VALUES
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111101', 'email', 'amira.shah@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111102', 'email', 'daniel.reed@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111103', 'email', 'nina.walsh@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111104', 'email', 'sam.green@example.com'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111105', 'email', 'jordan.ellis@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111106', 'email', 'alex.hill@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111107', 'email', 'casey.lee@fusionlets.example'),
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111108', 'email', 'sam.former@fusionlets.example');

INSERT INTO accounts (id, party_id, email, password_hash, display_name, kind, mfa_secret, mfa_enabled) VALUES
  ('33333333-3333-4333-8333-333333333301', NULL, 'avery.cole@fusionlets.example', 'pending-env', 'Avery Cole', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333302', NULL, 'maya.patel@fusionlets.example', 'pending-env', 'Maya Patel', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333303', NULL, 'theo.marsh@fusionlets.example', 'pending-env', 'Theo Marsh', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333304', NULL, 'priya.nair@fusionlets.example', 'pending-env', 'Priya Nair', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333305', NULL, 'owen.brooks@fusionlets.example', 'pending-env', 'Owen Brooks', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333306', NULL, 'helen.cho@fusionlets.example', 'pending-env', 'Helen Cho', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333307', NULL, 'rory.adebayo@fusionlets.example', 'pending-env', 'Rory Adebayo', 'staff', NULL, true),
  ('33333333-3333-4333-8333-333333333308', '11111111-1111-4111-8111-111111111101', 'amira.shah@fusionlets.example', 'pending-env', 'Amira Shah', 'landlord', NULL, false),
  ('33333333-3333-4333-8333-333333333309', '11111111-1111-4111-8111-111111111102', 'daniel.reed@fusionlets.example', 'pending-env', 'Daniel Reed', 'landlord', NULL, false),
  ('33333333-3333-4333-8333-333333333310', '11111111-1111-4111-8111-111111111103', 'nina.walsh@fusionlets.example', 'pending-env', 'Nina Walsh', 'landlord', NULL, false),
  ('33333333-3333-4333-8333-333333333311', '11111111-1111-4111-8111-111111111105', 'jordan.ellis@fusionlets.example', 'pending-env', 'Jordan Ellis', 'occupier', NULL, false),
  ('33333333-3333-4333-8333-333333333312', '11111111-1111-4111-8111-111111111106', 'alex.hill@fusionlets.example', 'pending-env', 'Alex Hill', 'occupier', NULL, false),
  ('33333333-3333-4333-8333-333333333313', '11111111-1111-4111-8111-111111111107', 'casey.lee@fusionlets.example', 'pending-env', 'Casey Lee', 'occupier', NULL, false),
  ('33333333-3333-4333-8333-333333333314', '11111111-1111-4111-8111-111111111108', 'sam.former@fusionlets.example', 'pending-env', 'Sam Former', 'occupier', NULL, false);

INSERT INTO role_grants (id, account_id, role, team, scope_type, scope_id, starts_on) VALUES
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333301', 'administrator', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333302', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222201', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333302', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222203', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333303', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222202', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333303', 'property_manager', NULL, 'property', '22222222-2222-4222-8222-222222222204', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222201', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222202', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222203', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333304', 'compliance', NULL, 'property', '22222222-2222-4222-8222-222222222204', '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333305', 'billing', 'billing', 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333306', 'billing', 'billing', 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333306', 'finance_approver', 'finance', 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333307', 'management', 'management', 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333308', 'landlord', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333309', 'landlord', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333310', 'landlord', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333311', 'occupier', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333312', 'occupier', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333313', 'occupier', NULL, 'global', NULL, '2024-01-01'),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333314', 'occupier', NULL, 'global', NULL, '2024-01-01');

INSERT INTO properties (id, reference, address_line, borough, postcode, property_type, beds, access_notes, manager_account_id, source_reference) VALUES
  ('22222222-2222-4222-8222-222222222201', 'FL-1041', '14 Cedar Road', 'Harrow', 'HA1 2AB', 'house', 3, 'Level access notes are on the property record.', '33333333-3333-4333-8333-333333333302', 'seed'),
  ('22222222-2222-4222-8222-222222222202', 'FL-1042', '26 Willow Close', 'Hillingdon', 'UB8 3CD', 'house', 3, 'Level access notes are on the property record.', '33333333-3333-4333-8333-333333333303', 'seed'),
  ('22222222-2222-4222-8222-222222222203', 'FL-1043', '8 Elm Court', 'Brent', 'HA9 4EF', 'house', 2, 'Level access notes are on the property record.', '33333333-3333-4333-8333-333333333302', 'seed'),
  ('22222222-2222-4222-8222-222222222204', 'FL-1044', '3 Maple Way', 'Barnet', 'EN5 5GH', 'house', 2, 'Level access notes are on the property record.', '33333333-3333-4333-8333-333333333303', 'seed');

INSERT INTO property_parties (id, property_id, party_id, role, started_on) VALUES
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'primary_landlord', '2025-04-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'primary_landlord', '2024-02-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111102', 'primary_landlord', '2025-07-01'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111103', 'primary_landlord', '2026-10-01');

INSERT INTO landlord_agreements (id, property_id, reference, signed_on, term_months, starts_on, finish_on, finish_exclusive, rent_start, notice_days, monthly_rent_pence, source_reference) VALUES
  ('44444444-4444-4444-8444-444444444401', '22222222-2222-4222-8222-222222222201', 'LA-301', '2025-04-01', 36, '2025-04-01', '2028-03-31', '2028-04-01', '2025-04-01', 60, 185000, 'seed'),
  ('44444444-4444-4444-8444-444444444402', '22222222-2222-4222-8222-222222222202', 'LA-302', '2024-02-01', 36, '2024-02-01', '2027-01-31', '2027-02-01', '2024-02-01', 60, 172000, 'seed'),
  ('44444444-4444-4444-8444-444444444403', '22222222-2222-4222-8222-222222222203', 'LA-303', '2025-07-01', 36, '2025-07-01', '2028-06-30', '2028-07-01', '2025-07-01', 60, 199000, 'seed'),
  ('44444444-4444-4444-8444-444444444404', '22222222-2222-4222-8222-222222222204', 'LA-304', '2026-10-01', 24, '2026-10-01', '2028-09-30', '2028-10-01', '2026-10-01', 60, 150000, 'seed');

INSERT INTO agreement_parties (id, agreement_id, party_id, role) VALUES
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444401', '11111111-1111-4111-8111-111111111101', 'landlord'),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444402', '11111111-1111-4111-8111-111111111101', 'landlord'),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444403', '11111111-1111-4111-8111-111111111102', 'landlord'),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444404', '11111111-1111-4111-8111-111111111103', 'landlord');

INSERT INTO rent_periods (id, agreement_id, starts_on, monthly_rent_pence) VALUES
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444401', '2025-04-01', 185000),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444402', '2024-02-01', 172000),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444403', '2025-07-01', 199000),
  (gen_random_uuid(), '44444444-4444-4444-8444-444444444404', '2026-10-01', 150000);

INSERT INTO bookings (id, property_id, reference, council_name, starts_on, departs_on, nightly_rate_pence, confirmed_on, source_reference) VALUES
  ('55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222201', 'BK-821', 'Harrow', '2026-10-01', '2027-01-31', 8500, '2026-10-01', 'seed'),
  ('55555555-5555-4555-8555-555555555502', '22222222-2222-4222-8222-222222222202', 'BK-822', 'Hillingdon', '2026-11-01', '2027-01-15', 7900, '2026-11-01', 'seed'),
  ('55555555-5555-4555-8555-555555555503', '22222222-2222-4222-8222-222222222203', 'BK-823', 'Brent', '2026-08-01', '2027-03-31', 9500, '2026-08-01', 'seed');

INSERT INTO booking_rates (id, booking_id, starts_on, ends_on, nightly_rate_pence, rate_key) VALUES
  (gen_random_uuid(), '55555555-5555-4555-8555-555555555501', '2026-10-01', '2027-01-31', 8500, 'cedar-85'),
  (gen_random_uuid(), '55555555-5555-4555-8555-555555555502', '2026-11-01', '2027-01-15', 7900, 'willow-79'),
  (gen_random_uuid(), '55555555-5555-4555-8555-555555555503', '2026-08-01', '2027-03-31', 9500, 'elm-95');

INSERT INTO placements (id, property_id, booking_id, starts_on, departed_on) VALUES
  ('66666666-6666-4666-8666-666666666604', '22222222-2222-4222-8222-222222222201', NULL, '2026-01-01', '2026-06-01'),
  ('66666666-6666-4666-8666-666666666601', '22222222-2222-4222-8222-222222222201', '55555555-5555-4555-8555-555555555501', '2026-10-01', NULL),
  ('66666666-6666-4666-8666-666666666602', '22222222-2222-4222-8222-222222222202', '55555555-5555-4555-8555-555555555502', '2026-11-01', NULL),
  ('66666666-6666-4666-8666-666666666603', '22222222-2222-4222-8222-222222222203', '55555555-5555-4555-8555-555555555503', '2026-08-01', NULL);

INSERT INTO placement_members (id, placement_id, party_id, started_on, ended_on) VALUES
  (gen_random_uuid(), '66666666-6666-4666-8666-666666666604', '11111111-1111-4111-8111-111111111108', '2026-01-01', '2026-06-01'),
  (gen_random_uuid(), '66666666-6666-4666-8666-666666666601', '11111111-1111-4111-8111-111111111105', '2026-10-01', NULL),
  (gen_random_uuid(), '66666666-6666-4666-8666-666666666602', '11111111-1111-4111-8111-111111111106', '2026-11-01', NULL),
  (gen_random_uuid(), '66666666-6666-4666-8666-666666666603', '11111111-1111-4111-8111-111111111107', '2026-08-01', NULL);

INSERT INTO household_notes (id, placement_id, body) VALUES
  (gen_random_uuid(), '66666666-6666-4666-8666-666666666601', 'Fictional household note for the current Cedar Road placement. Not for landlords or billing.');

INSERT INTO documents (id, property_id, title, audience, source_reference) VALUES
  ('77777777-7777-4777-8777-777777777701', '22222222-2222-4222-8222-222222222201', 'Signed company let', 'owner', 'seed'),
  ('77777777-7777-4777-8777-777777777702', '22222222-2222-4222-8222-222222222201', 'Gas safety record', 'owner', 'seed'),
  ('77777777-7777-4777-8777-777777777703', '22222222-2222-4222-8222-222222222201', 'Booking confirmation', 'council', 'seed'),
  ('77777777-7777-4777-8777-777777777704', '22222222-2222-4222-8222-222222222201', 'Move-in information', 'resident', 'seed'),
  ('77777777-7777-4777-8777-777777777705', '22222222-2222-4222-8222-222222222201', 'Previous occupancy confirmation', 'resident', 'seed');

INSERT INTO document_versions (id, document_id, version_no, storage_key, checksum, content_type, byte_size, scan_state) VALUES
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777701', 1, 'owner-cedar', 'seed', 'application/pdf', 45, 'clean'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777702', 1, 'gas-cedar', 'seed', 'application/pdf', 45, 'clean'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777703', 1, 'council-cedar', 'seed', 'application/pdf', 45, 'clean'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777704', 1, 'resident-cedar', 'seed', 'application/pdf', 45, 'clean'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777705', 1, 'former-cedar', 'seed', 'application/pdf', 45, 'clean');

INSERT INTO document_links (id, document_id, parent_type, parent_id) VALUES
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777701', 'agreement', '44444444-4444-4444-8444-444444444401'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777702', 'certificate', '99999999-9999-4999-8999-999999999901'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777703', 'booking', '55555555-5555-4555-8555-555555555501'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777704', 'placement', '66666666-6666-4666-8666-666666666601'),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777705', 'placement', '66666666-6666-4666-8666-666666666604');

INSERT INTO document_grants (id, document_id, party_id, starts_on, ends_on) VALUES
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777701', '11111111-1111-4111-8111-111111111101', '2025-04-01', NULL),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777702', '11111111-1111-4111-8111-111111111101', '2025-04-01', NULL),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777704', '11111111-1111-4111-8111-111111111105', '2026-10-01', NULL),
  (gen_random_uuid(), '77777777-7777-4777-8777-777777777705', '11111111-1111-4111-8111-111111111108', '2026-01-01', '2026-06-01');

INSERT INTO requirements (id, property_id, kind, mandatory, applicability) VALUES
  ('99999999-9999-4999-8999-999999999911', '22222222-2222-4222-8222-222222222201', 'gas', true, 'Self-contained home with gas'),
  ('99999999-9999-4999-8999-999999999912', '22222222-2222-4222-8222-222222222202', 'electrical', true, 'Electrical installation condition'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222203', 'gas', true, 'Self-contained home with gas'),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222204', 'epc', true, 'Energy performance certificate');

INSERT INTO certificates (id, requirement_id, property_id, document_id, kind, issued_on, expires_on, status, review_status, version_no) VALUES
  ('99999999-9999-4999-8999-999999999901', '99999999-9999-4999-8999-999999999911', '22222222-2222-4222-8222-222222222201', '77777777-7777-4777-8777-777777777702', 'gas', '2025-12-12', '2026-12-12', 'expired', 'accepted', 1),
  ('99999999-9999-4999-8999-999999999902', '99999999-9999-4999-8999-999999999912', '22222222-2222-4222-8222-222222222202', NULL, 'electrical', '2025-01-06', '2027-01-06', 'current', 'accepted', 1);

INSERT INTO repairs (id, reference, property_id, placement_id, reporter_party_id, title, room, priority, due_on, access_notes, status, responsibility) VALUES
  ('88888888-8888-4888-8888-888888888801', 'REP-204', '22222222-2222-4222-8222-222222222201', '66666666-6666-4666-8666-666666666601', '11111111-1111-4111-8111-111111111105', 'Kitchen tap leak', 'Kitchen', 'routine', '2026-12-18', 'Weekday mornings', 'open', 'Fusion Lets');

INSERT INTO repair_events (id, repair_id, body, visibility, created_at) VALUES
  (gen_random_uuid(), '88888888-8888-4888-8888-888888888801', 'Reported by the occupier.', 'resident', '2026-12-15T09:00:00Z'),
  (gen_random_uuid(), '88888888-8888-4888-8888-888888888801', 'Assigned to property management.', 'resident', '2026-12-16T09:00:00Z');

INSERT INTO tasks (id, property_id, kind, title, priority, due_on, owner_account_id, status, reason, source_type) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', '22222222-2222-4222-8222-222222222201', 'compliance', 'Gas safety overdue', 'Urgent', '2026-12-12', '33333333-3333-4333-8333-333333333302', 'open', 'Certificate expired on 12 Dec 2026.', 'compliance'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02', '22222222-2222-4222-8222-222222222201', 'repair', 'Kitchen tap leak', 'Open', '2026-12-18', '33333333-3333-4333-8333-333333333302', 'open', 'Open repair.', 'repair'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03', '22222222-2222-4222-8222-222222222202', 'compliance', 'Electrical report', 'Due soon', '2027-01-06', '33333333-3333-4333-8333-333333333303', 'open', 'Evidence due in 20 days.', 'compliance'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa04', '22222222-2222-4222-8222-222222222202', 'booking', 'Booking end', 'Review', '2027-01-15', '33333333-3333-4333-8333-333333333303', 'open', 'Departure in 29 days.', 'booking'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa05', '22222222-2222-4222-8222-222222222202', 'agreement', 'Agreement end', 'Review', '2027-01-31', '33333333-3333-4333-8333-333333333303', 'open', 'Lease ends in 45 days, with 16 nights between departure and the last lease day.', 'agreement'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa06', '22222222-2222-4222-8222-222222222201', 'booking', 'Booking end', 'Review', '2027-01-31', '33333333-3333-4333-8333-333333333302', 'open', 'Departure in 45 days.', 'booking');

INSERT INTO enquiries (id, request_id, source, status, assigned_team, contact_name, email, payload, party_id, created_at) VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01', 'seed-sam-green', 'rent-offer', 'new', 'landlord-enquiries', 'Sam Green', 'sam.green@example.com',
   '{"message":"Prospective landlord in Harrow. No property linked yet."}'::jsonb, '11111111-1111-4111-8111-111111111104', '2026-12-17T09:00:00Z');

INSERT INTO interactions (id, party_id, kind, body, follow_up_on, owner_account_id) VALUES
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111104', 'call', 'Discuss potential property in Harrow.', '2026-12-20', '33333333-3333-4333-8333-333333333302');

INSERT INTO payables (id, agreement_id, property_id, period_start, period_end, amount_pence, status, due_on, source_key) VALUES
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc11', '44444444-4444-4444-8444-444444444401', '22222222-2222-4222-8222-222222222201', '2026-11-01', '2026-12-01', 185000, 'paid', '2026-11-01', 'payable:22222222-2222-4222-8222-222222222201:2026-11'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc12', '44444444-4444-4444-8444-444444444402', '22222222-2222-4222-8222-222222222202', '2026-11-01', '2026-12-01', 172000, 'paid', '2026-11-01', 'payable:22222222-2222-4222-8222-222222222202:2026-11'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc13', '44444444-4444-4444-8444-444444444403', '22222222-2222-4222-8222-222222222203', '2026-11-01', '2026-12-01', 199000, 'issued', '2026-11-01', 'payable:22222222-2222-4222-8222-222222222203:2026-11'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc14', '44444444-4444-4444-8444-444444444404', '22222222-2222-4222-8222-222222222204', '2026-11-01', '2026-12-01', 150000, 'issued', '2026-11-01', 'payable:22222222-2222-4222-8222-222222222204:2026-11'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc01', '44444444-4444-4444-8444-444444444401', '22222222-2222-4222-8222-222222222201', '2026-12-01', '2027-01-01', 185000, 'paid', '2026-12-01', 'payable:22222222-2222-4222-8222-222222222201:2026-12'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc02', '44444444-4444-4444-8444-444444444402', '22222222-2222-4222-8222-222222222202', '2026-12-01', '2027-01-01', 172000, 'paid', '2026-12-01', 'payable:22222222-2222-4222-8222-222222222202:2026-12'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc03', '44444444-4444-4444-8444-444444444403', '22222222-2222-4222-8222-222222222203', '2026-12-01', '2027-01-01', 199000, 'paid', '2026-12-01', 'payable:22222222-2222-4222-8222-222222222203:2026-12'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccc04', '44444444-4444-4444-8444-444444444404', '22222222-2222-4222-8222-222222222204', '2026-12-01', '2027-01-01', 150000, 'paid', '2026-12-01', 'payable:22222222-2222-4222-8222-222222222204:2026-12');

INSERT INTO invoices (id, booking_id, property_id, period_start, period_end, amount_pence, status, source_key) VALUES
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd01', '55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222201', '2026-12-01', '2027-01-01', 263500, 'draft', 'invoice:22222222-2222-4222-8222-222222222201:2026-12'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd02', '55555555-5555-4555-8555-555555555502', '22222222-2222-4222-8222-222222222202', '2026-12-01', '2027-01-01', 244900, 'draft', 'invoice:22222222-2222-4222-8222-222222222202:2026-12'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd03', '55555555-5555-4555-8555-555555555503', '22222222-2222-4222-8222-222222222203', '2026-12-01', '2027-01-01', 294500, 'draft', 'invoice:22222222-2222-4222-8222-222222222203:2026-12');

INSERT INTO charge_lines (id, invoice_id, property_id, period_start, period_end, rate_pence, nights, amount_pence, kind, rate_key, source_key) VALUES
  (gen_random_uuid(), 'dddddddd-dddd-4ddd-8ddd-dddddddddd01', '22222222-2222-4222-8222-222222222201', '2026-12-01', '2027-01-01', 8500, 31, 263500, 'council', 'cedar-85', 'charge:22222222-2222-4222-8222-222222222201:2026-12:cedar-85:2026-12-01'),
  (gen_random_uuid(), 'dddddddd-dddd-4ddd-8ddd-dddddddddd02', '22222222-2222-4222-8222-222222222202', '2026-12-01', '2027-01-01', 7900, 31, 244900, 'council', 'willow-79', 'charge:22222222-2222-4222-8222-222222222202:2026-12:willow-79:2026-12-01'),
  (gen_random_uuid(), 'dddddddd-dddd-4ddd-8ddd-dddddddddd03', '22222222-2222-4222-8222-222222222203', '2026-12-01', '2027-01-01', 9500, 31, 294500, 'council', 'elm-95', 'charge:22222222-2222-4222-8222-222222222203:2026-12:elm-95:2026-12-01');

INSERT INTO payments (id, property_id, amount_pence, paid_on, reference, idempotency_key) VALUES
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee11', '22222222-2222-4222-8222-222222222201', 185000, '2026-11-01', 'PAY-nov-cedar', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc11'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee12', '22222222-2222-4222-8222-222222222202', 172000, '2026-11-01', 'PAY-nov-willow', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc12'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01', '22222222-2222-4222-8222-222222222201', 185000, '2026-12-01', 'PAY-dec-cedar', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc01'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee02', '22222222-2222-4222-8222-222222222202', 172000, '2026-12-01', 'PAY-dec-willow', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc02'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee03', '22222222-2222-4222-8222-222222222203', 199000, '2026-12-01', 'PAY-dec-elm', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc03'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee04', '22222222-2222-4222-8222-222222222204', 150000, '2026-12-01', 'PAY-dec-maple', 'seed-pay-cccccccc-cccc-4ccc-8ccc-cccccccccc04');

INSERT INTO allocations (id, payment_id, payable_id, amount_pence) VALUES
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee11', 'cccccccc-cccc-4ccc-8ccc-cccccccccc11', 185000),
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee12', 'cccccccc-cccc-4ccc-8ccc-cccccccccc12', 172000),
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01', 'cccccccc-cccc-4ccc-8ccc-cccccccccc01', 185000),
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee02', 'cccccccc-cccc-4ccc-8ccc-cccccccccc02', 172000),
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee03', 'cccccccc-cccc-4ccc-8ccc-cccccccccc03', 199000),
  (gen_random_uuid(), 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee04', 'cccccccc-cccc-4ccc-8ccc-cccccccccc04', 150000);

SELECT set_config('app.role', '', false);
