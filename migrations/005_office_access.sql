-- Staff-only access for office CRM tables. Landlord and occupier roles are excluded.

GRANT SELECT, INSERT, UPDATE ON
  property_profiles, property_status_history, councils, council_contacts, council_rates,
  council_requirements, availability_snapshots, availability_lines, reservations,
  booking_forms, booking_form_members, occupancy_events, voids, void_tasks, handbacks,
  handback_items, utility_providers, property_utilities, meter_readings, landlord_grades,
  complaints, landlord_ledger, keys_held, diary_events, communication_log, notices, rent_reviews
TO fusion_app;

CREATE OR REPLACE FUNCTION app_is_staff() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT app_has_any(ARRAY['administrator', 'property_manager', 'compliance', 'billing', 'finance_approver', 'management'])
$$;

ALTER TABLE property_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_staff ON property_profiles FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE property_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY status_history_staff ON property_status_history FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE councils ENABLE ROW LEVEL SECURITY;
CREATE POLICY councils_staff ON councils FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE council_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY council_contacts_staff ON council_contacts FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE council_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY council_rates_staff ON council_rates FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'billing', 'property_manager']));

ALTER TABLE council_requirements ENABLE ROW LEVEL SECURITY;
CREATE POLICY council_requirements_staff ON council_requirements FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE availability_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY availability_snapshots_staff ON availability_snapshots FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE availability_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY availability_lines_staff ON availability_lines FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY reservations_staff ON reservations FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE booking_forms ENABLE ROW LEVEL SECURITY;
CREATE POLICY booking_forms_staff ON booking_forms FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id) AND NOT app_has_any(ARRAY['billing', 'finance_approver']))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE booking_form_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY booking_form_members_staff ON booking_form_members FOR ALL TO fusion_app
  USING (
    app_is_staff()
    AND NOT app_has_any(ARRAY['billing', 'finance_approver', 'management'])
    AND EXISTS (SELECT 1 FROM booking_forms f WHERE f.id = form_id AND app_can_property(f.property_id))
  )
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE occupancy_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY occupancy_events_staff ON occupancy_events FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE voids ENABLE ROW LEVEL SECURITY;
CREATE POLICY voids_staff ON voids FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE void_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY void_tasks_staff ON void_tasks FOR ALL TO fusion_app
  USING (
    app_is_staff()
    AND EXISTS (SELECT 1 FROM voids v WHERE v.id = void_id AND app_can_property(v.property_id))
  )
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE handbacks ENABLE ROW LEVEL SECURITY;
CREATE POLICY handbacks_staff ON handbacks FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE handback_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY handback_items_staff ON handback_items FOR ALL TO fusion_app
  USING (
    app_is_staff()
    AND EXISTS (SELECT 1 FROM handbacks h WHERE h.id = handback_id AND app_can_property(h.property_id))
  )
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE utility_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY utility_providers_staff ON utility_providers FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE property_utilities ENABLE ROW LEVEL SECURITY;
CREATE POLICY property_utilities_staff ON property_utilities FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager', 'billing']));

ALTER TABLE meter_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY meter_readings_staff ON meter_readings FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE landlord_grades ENABLE ROW LEVEL SECURITY;
CREATE POLICY landlord_grades_staff ON landlord_grades FOR ALL TO fusion_app
  USING (app_is_staff())
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY complaints_staff ON complaints FOR ALL TO fusion_app
  USING (app_is_staff() AND (property_id IS NULL OR app_can_property(property_id)))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE landlord_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY landlord_ledger_staff ON landlord_ledger FOR SELECT TO fusion_app
  USING (
    app_has_any(ARRAY['administrator', 'billing', 'finance_approver', 'management'])
    AND app_can_property(property_id)
  );

ALTER TABLE keys_held ENABLE ROW LEVEL SECURITY;
CREATE POLICY keys_staff ON keys_held FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id) AND NOT app_has_any(ARRAY['billing', 'finance_approver']))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE diary_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY diary_staff ON diary_events FOR ALL TO fusion_app
  USING (app_is_staff() AND (property_id IS NULL OR app_can_property(property_id)))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager', 'compliance']));

ALTER TABLE communication_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY comms_staff ON communication_log FOR ALL TO fusion_app
  USING (app_is_staff() AND (property_id IS NULL OR app_can_property(property_id)))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY notices_staff ON notices FOR ALL TO fusion_app
  USING (app_is_staff() AND app_can_property(property_id))
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager']));

ALTER TABLE rent_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY rent_reviews_staff ON rent_reviews FOR ALL TO fusion_app
  USING (
    app_is_staff()
    AND EXISTS (
      SELECT 1 FROM landlord_agreements a
      WHERE a.id = agreement_id AND app_can_property(a.property_id)
    )
  )
  WITH CHECK (app_has_any(ARRAY['administrator', 'property_manager', 'billing']));
