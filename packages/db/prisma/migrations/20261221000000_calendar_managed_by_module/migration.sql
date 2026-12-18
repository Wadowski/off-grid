-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- System-created calendars (OG-332). A calendar with managed_by_module was created by the system
-- for a user because that module needs it. The module manages it: the calendar module refuses
-- rename and delete on it. User-made calendars keep the column null.
ALTER TABLE calendar.calendar
  ADD COLUMN managed_by_module text CHECK (char_length(managed_by_module) BETWEEN 1 AND 50);

-- At most one system calendar per module and user, so a replayed user-created event cannot
-- create a second one.
CREATE UNIQUE INDEX calendar_managed_by_module_user_uidx ON calendar.calendar (user_id, managed_by_module)
  WHERE managed_by_module IS NOT NULL;

-- Existing users get the Meal plan calendar once, here. New users get it from the event.
INSERT INTO calendar.calendar (calendar_id, user_id, name, color, is_default, managed_by_module)
SELECT gen_random_uuid(), ua.user_id, 'Meal plan', 'green', false, 'food'
FROM identity.user_account ua
ON CONFLICT DO NOTHING;
