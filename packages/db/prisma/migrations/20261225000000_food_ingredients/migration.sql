-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Food ingredients (OG-336, ADR 0065, ADR 0070). The library is server-wide and every signed-in
-- person reads it, so every table is scope shared. As for ingredient_category in OG-335, the
-- runtime role gets explicit write grants on top of the shared scope. created_by records the
-- creator, who alone may edit or archive an ingredient; the use case checks it, there is no RLS.
-- Ingredients are never deleted, so offgrid_app has no DELETE on food.ingredient.

CREATE TABLE food.ingredient (
  id            uuid        PRIMARY KEY,
  name          text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  name_key      text        NOT NULL CHECK (char_length(name_key) BETWEEN 1 AND 100),
  category_code text        NOT NULL REFERENCES food.ingredient_category (code),
  unit          text        NOT NULL REFERENCES food.unit (code),
  created_by    uuid        NOT NULL,
  archived_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  version       integer     NOT NULL DEFAULT 1 CHECK (version >= 1)
);
SELECT public.offgrid_declare_scope('food', 'ingredient', 'shared');
GRANT INSERT, UPDATE ON food.ingredient TO offgrid_app;
CREATE INDEX ingredient_name_key_id_idx ON food.ingredient (name_key, id);
CREATE INDEX ingredient_category_code_idx ON food.ingredient (category_code);

CREATE TABLE food.ingredient_nutrient (
  ingredient_id uuid          NOT NULL REFERENCES food.ingredient (id),
  nutrient_code text          NOT NULL REFERENCES food.nutrient (code),
  amount        numeric(12,4) NOT NULL CHECK (amount >= 0),
  PRIMARY KEY (ingredient_id, nutrient_code)
);
SELECT public.offgrid_declare_scope('food', 'ingredient_nutrient', 'shared');
GRANT INSERT, DELETE ON food.ingredient_nutrient TO offgrid_app;

CREATE TABLE food.ingredient_allergen (
  ingredient_id uuid NOT NULL REFERENCES food.ingredient (id),
  allergen_code text NOT NULL REFERENCES food.allergen (code),
  PRIMARY KEY (ingredient_id, allergen_code)
);
SELECT public.offgrid_declare_scope('food', 'ingredient_allergen', 'shared');
GRANT INSERT, DELETE ON food.ingredient_allergen TO offgrid_app;
CREATE INDEX ingredient_allergen_allergen_code_idx ON food.ingredient_allergen (allergen_code);

CREATE TABLE food.ingredient_diet_type (
  ingredient_id  uuid NOT NULL REFERENCES food.ingredient (id),
  diet_type_code text NOT NULL REFERENCES food.diet_type (code),
  PRIMARY KEY (ingredient_id, diet_type_code)
);
SELECT public.offgrid_declare_scope('food', 'ingredient_diet_type', 'shared');
GRANT INSERT, DELETE ON food.ingredient_diet_type TO offgrid_app;
CREATE INDEX ingredient_diet_type_diet_type_code_idx ON food.ingredient_diet_type (diet_type_code);

CREATE TABLE food.ingredient_translation (
  ingredient_id uuid NOT NULL REFERENCES food.ingredient (id),
  locale        text NOT NULL CHECK (locale IN ('en', 'pl')),
  name          text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  PRIMARY KEY (ingredient_id, locale)
);
SELECT public.offgrid_declare_scope('food', 'ingredient_translation', 'shared');
GRANT INSERT, DELETE ON food.ingredient_translation TO offgrid_app;
