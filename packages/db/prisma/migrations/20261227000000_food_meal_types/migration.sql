-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Food meal types (OG-339, ADR 0073). Types classify a meal (pasta, soups, vegetarian). The lists
-- are server-wide, so every table is scope shared. Anyone signed in can add a type; created_by
-- records who added it, for tracking only. The owner check for changing a meal's types lives in
-- the use case, as for meals. Types attach to the meal row, never to meal_version.

CREATE TABLE food.meal_type (
  code       text        PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
SELECT public.offgrid_declare_scope('food', 'meal_type', 'shared');
GRANT INSERT ON food.meal_type TO offgrid_app;

CREATE TABLE food.meal_type_translation (
  meal_type_code text NOT NULL REFERENCES food.meal_type (code),
  locale         text NOT NULL CHECK (locale IN ('en', 'pl')),
  name           text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  PRIMARY KEY (meal_type_code, locale)
);
SELECT public.offgrid_declare_scope('food', 'meal_type_translation', 'shared');
GRANT INSERT ON food.meal_type_translation TO offgrid_app;

CREATE TABLE food.meal_meal_type (
  meal_id        uuid NOT NULL REFERENCES food.meal (id),
  meal_type_code text NOT NULL REFERENCES food.meal_type (code),
  PRIMARY KEY (meal_id, meal_type_code)
);
SELECT public.offgrid_declare_scope('food', 'meal_meal_type', 'shared');
GRANT INSERT, DELETE ON food.meal_meal_type TO offgrid_app;
CREATE INDEX meal_meal_type_meal_type_code_idx ON food.meal_meal_type (meal_type_code);

INSERT INTO food.meal_type (code) VALUES
  ('pasta'), ('soups'), ('salads'), ('vegetarian'), ('desserts'), ('baked_dishes'), ('grilled_dishes');

INSERT INTO food.meal_type_translation (meal_type_code, locale, name) VALUES
  ('pasta', 'en', 'Pasta'), ('pasta', 'pl', 'Makarony'),
  ('soups', 'en', 'Soups'), ('soups', 'pl', 'Zupy'),
  ('salads', 'en', 'Salads'), ('salads', 'pl', 'Sałatki'),
  ('vegetarian', 'en', 'Vegetarian'), ('vegetarian', 'pl', 'Wegetariańskie'),
  ('desserts', 'en', 'Desserts'), ('desserts', 'pl', 'Desery'),
  ('baked_dishes', 'en', 'Baked dishes'), ('baked_dishes', 'pl', 'Dania zapiekane'),
  ('grilled_dishes', 'en', 'Grilled dishes'), ('grilled_dishes', 'pl', 'Dania z grilla');
