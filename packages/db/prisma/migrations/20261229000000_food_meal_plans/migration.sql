-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Personal day plans (OG-342, ADR 0076). Owner-only: the policy below replaces the
-- generic family-or-user policy so that no family branch exists until OG-346.
CREATE TABLE food.meal_plan (
  id          uuid        PRIMARY KEY,
  family_id   uuid,
  user_id     uuid,
  owner_id    uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  plan_date   date        NOT NULL,
  notes       text        CHECK (char_length(notes) <= 2000),
  version     integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id),
  UNIQUE (owner_id, plan_date)
);
SELECT public.offgrid_declare_scope('food', 'meal_plan', 'family-or-user');
DROP POLICY meal_plan_scope ON food.meal_plan;
CREATE POLICY meal_plan_owner_access ON food.meal_plan
  FOR ALL
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE TABLE food.meal_plan_item (
  id               uuid        PRIMARY KEY,
  meal_plan_id     uuid        NOT NULL,
  family_id        uuid,
  user_id          uuid,
  owner_id         uuid        GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  meal_version_id  uuid        NOT NULL REFERENCES food.meal_version (id),
  food_type        text        NOT NULL CHECK (food_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  start_time       time        NOT NULL,
  duration_minutes integer     NOT NULL CHECK (duration_minutes BETWEEN 1 AND 1440),
  servings         integer     NOT NULL CHECK (servings BETWEEN 1 AND 1000),
  notes            text        CHECK (char_length(notes) <= 500),
  status           text        NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'cooked', 'skipped')),
  created_by       uuid        NOT NULL,
  version          integer     NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (meal_plan_id, owner_id) REFERENCES food.meal_plan (id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('food', 'meal_plan_item', 'family-or-user');
DROP POLICY meal_plan_item_scope ON food.meal_plan_item;
CREATE POLICY meal_plan_item_owner_access ON food.meal_plan_item
  FOR ALL
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE INDEX meal_plan_item_plan_start_idx ON food.meal_plan_item (meal_plan_id, start_time);
CREATE INDEX meal_plan_item_meal_version_id_idx ON food.meal_plan_item (meal_version_id);
