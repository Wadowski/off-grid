-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- System-managed calendars (OG-332). A calendar with a system_key was created automatically for
-- a user or a family because another module needs it. Its policy says what the owner may do.
-- Only the calendar module writes these columns. user-made calendars keep both columns null.
ALTER TABLE calendar.calendar
  ADD COLUMN system_key text,
  ADD COLUMN managed_by_module text,
  ADD COLUMN policy jsonb,
  ADD CONSTRAINT calendar_system_key_has_module_check
    CHECK ((system_key IS NULL) = (managed_by_module IS NULL)),
  ADD CONSTRAINT calendar_system_key_has_policy_check
    CHECK (system_key IS NULL OR policy IS NOT NULL);

-- At most one system calendar per key and owner, so a replayed event cannot create a second one.
CREATE UNIQUE INDEX calendar_system_key_user_uidx ON calendar.calendar (system_key, user_id)
  WHERE system_key IS NOT NULL AND user_id IS NOT NULL;
CREATE UNIQUE INDEX calendar_system_key_family_uidx ON calendar.calendar (system_key, family_id)
  WHERE system_key IS NOT NULL AND family_id IS NOT NULL;
