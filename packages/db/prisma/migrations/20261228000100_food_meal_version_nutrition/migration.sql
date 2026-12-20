-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Computed nutrition, allergens and diet types for a meal version (OG-341, ADR 0065). The value is a
-- cache derived from the version's ingredients. It is rebuilt when an ingredient changes, and
-- rebuilt on read when a row is missing. The library is server-wide, so the table is scope shared.
-- The runtime role may insert and update the cache, and never delete from it.
CREATE TABLE food.meal_version_nutrition (
  meal_version_id uuid        PRIMARY KEY REFERENCES food.meal_version (id),
  payload         jsonb       NOT NULL,
  computed_at     timestamptz NOT NULL DEFAULT now()
);
SELECT public.offgrid_declare_scope('food', 'meal_version_nutrition', 'shared');
GRANT INSERT, UPDATE ON food.meal_version_nutrition TO offgrid_app;
