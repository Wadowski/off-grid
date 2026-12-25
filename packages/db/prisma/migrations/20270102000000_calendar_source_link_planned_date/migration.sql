-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE calendar.source_link ADD COLUMN planned_date date;

UPDATE calendar.source_link AS link
SET planned_date = (
  meal.starts_at AT TIME ZONE coalesce(
    (SELECT zone.time_zone FROM calendar.user_time_zone AS zone WHERE zone.user_id = meal.user_id),
    'UTC'
  )
)::date
FROM calendar.source_link AS meal
WHERE meal.source_type = link.source_type
  AND meal.source_id = link.source_id
  AND meal.user_id = link.user_id
  AND meal.sub_key = 'meal';
