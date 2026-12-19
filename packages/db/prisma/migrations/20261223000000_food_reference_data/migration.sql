-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Reference data (OG-335, ADR 0065). The lists are server-wide. Every signed-in person reads them.
-- Only ingredient categories change at runtime: any signed-in person can add one. created_by
-- records who added it, for tracking only. Names live in translation tables, one row per locale.

CREATE TABLE food.nutrient (
  code           text    PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  nutrient_group text    NOT NULL CHECK (nutrient_group IN ('macro', 'micro')),
  unit           text    NOT NULL CHECK (unit IN ('kcal', 'g', 'mg', 'ug')),
  sort_order     integer NOT NULL
);
SELECT public.offgrid_declare_scope('food', 'nutrient', 'shared');

CREATE TABLE food.nutrient_translation (
  nutrient_code text NOT NULL REFERENCES food.nutrient (code),
  locale        text NOT NULL CHECK (locale IN ('en', 'pl')),
  name          text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  PRIMARY KEY (nutrient_code, locale)
);
SELECT public.offgrid_declare_scope('food', 'nutrient_translation', 'shared');

CREATE TABLE food.allergen (
  code       text    PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  sort_order integer NOT NULL
);
SELECT public.offgrid_declare_scope('food', 'allergen', 'shared');

CREATE TABLE food.allergen_translation (
  allergen_code text NOT NULL REFERENCES food.allergen (code),
  locale        text NOT NULL CHECK (locale IN ('en', 'pl')),
  name          text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  PRIMARY KEY (allergen_code, locale)
);
SELECT public.offgrid_declare_scope('food', 'allergen_translation', 'shared');

CREATE TABLE food.diet_type (
  code       text    PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  sort_order integer NOT NULL
);
SELECT public.offgrid_declare_scope('food', 'diet_type', 'shared');

CREATE TABLE food.diet_type_translation (
  diet_type_code text NOT NULL REFERENCES food.diet_type (code),
  locale         text NOT NULL CHECK (locale IN ('en', 'pl')),
  name           text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  PRIMARY KEY (diet_type_code, locale)
);
SELECT public.offgrid_declare_scope('food', 'diet_type_translation', 'shared');

CREATE TABLE food.ingredient_category (
  code       text        PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
SELECT public.offgrid_declare_scope('food', 'ingredient_category', 'shared');
GRANT INSERT ON food.ingredient_category TO offgrid_app;

CREATE TABLE food.ingredient_category_translation (
  ingredient_category_code text NOT NULL REFERENCES food.ingredient_category (code),
  locale                   text NOT NULL CHECK (locale IN ('en', 'pl')),
  name                     text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  PRIMARY KEY (ingredient_category_code, locale)
);
SELECT public.offgrid_declare_scope('food', 'ingredient_category_translation', 'shared');
GRANT INSERT ON food.ingredient_category_translation TO offgrid_app;

-- Nutrients. Energy is kcal, the rest are grams, milligrams or micrograms per 100 g.
INSERT INTO food.nutrient (code, nutrient_group, unit, sort_order) VALUES
  ('energy', 'macro', 'kcal', 1),
  ('carbohydrates', 'macro', 'g', 2),
  ('sugars', 'macro', 'g', 3),
  ('protein', 'macro', 'g', 4),
  ('fat', 'macro', 'g', 5),
  ('saturated_fat', 'macro', 'g', 6),
  ('fiber', 'macro', 'g', 7),
  ('salt', 'macro', 'g', 8),
  ('vitamin_a', 'micro', 'ug', 9),
  ('vitamin_c', 'micro', 'mg', 10),
  ('vitamin_d', 'micro', 'ug', 11),
  ('vitamin_b12', 'micro', 'ug', 12),
  ('calcium', 'micro', 'mg', 13),
  ('iron', 'micro', 'mg', 14),
  ('potassium', 'micro', 'mg', 15),
  ('magnesium', 'micro', 'mg', 16);

INSERT INTO food.nutrient_translation (nutrient_code, locale, name) VALUES
  ('energy', 'en', 'Energy'), ('energy', 'pl', 'Energia'),
  ('carbohydrates', 'en', 'Carbohydrates'), ('carbohydrates', 'pl', 'Węglowodany'),
  ('sugars', 'en', 'Sugars'), ('sugars', 'pl', 'Cukry'),
  ('protein', 'en', 'Protein'), ('protein', 'pl', 'Białko'),
  ('fat', 'en', 'Fat'), ('fat', 'pl', 'Tłuszcz'),
  ('saturated_fat', 'en', 'Saturated fat'), ('saturated_fat', 'pl', 'Tłuszcze nasycone'),
  ('fiber', 'en', 'Fiber'), ('fiber', 'pl', 'Błonnik'),
  ('salt', 'en', 'Salt'), ('salt', 'pl', 'Sól'),
  ('vitamin_a', 'en', 'Vitamin A'), ('vitamin_a', 'pl', 'Witamina A'),
  ('vitamin_c', 'en', 'Vitamin C'), ('vitamin_c', 'pl', 'Witamina C'),
  ('vitamin_d', 'en', 'Vitamin D'), ('vitamin_d', 'pl', 'Witamina D'),
  ('vitamin_b12', 'en', 'Vitamin B12'), ('vitamin_b12', 'pl', 'Witamina B12'),
  ('calcium', 'en', 'Calcium'), ('calcium', 'pl', 'Wapń'),
  ('iron', 'en', 'Iron'), ('iron', 'pl', 'Żelazo'),
  ('potassium', 'en', 'Potassium'), ('potassium', 'pl', 'Potas'),
  ('magnesium', 'en', 'Magnesium'), ('magnesium', 'pl', 'Magnez');

-- The 14 allergens that must be declared under EU rules (Regulation (EU) No 1169/2011, Annex II).
INSERT INTO food.allergen (code, sort_order) VALUES
  ('gluten', 1), ('milk', 2), ('eggs', 3), ('tree_nuts', 4), ('peanuts', 5), ('soy', 6),
  ('fish', 7), ('crustaceans', 8), ('molluscs', 9), ('celery', 10), ('mustard', 11),
  ('sesame', 12), ('sulphites', 13), ('lupin', 14);

INSERT INTO food.allergen_translation (allergen_code, locale, name) VALUES
  ('gluten', 'en', 'Gluten'), ('gluten', 'pl', 'Gluten'),
  ('milk', 'en', 'Milk'), ('milk', 'pl', 'Mleko'),
  ('eggs', 'en', 'Eggs'), ('eggs', 'pl', 'Jaja'),
  ('tree_nuts', 'en', 'Tree nuts'), ('tree_nuts', 'pl', 'Orzechy'),
  ('peanuts', 'en', 'Peanuts'), ('peanuts', 'pl', 'Orzeszki ziemne'),
  ('soy', 'en', 'Soy'), ('soy', 'pl', 'Soja'),
  ('fish', 'en', 'Fish'), ('fish', 'pl', 'Ryby'),
  ('crustaceans', 'en', 'Crustaceans'), ('crustaceans', 'pl', 'Skorupiaki'),
  ('molluscs', 'en', 'Molluscs'), ('molluscs', 'pl', 'Mięczaki'),
  ('celery', 'en', 'Celery'), ('celery', 'pl', 'Seler'),
  ('mustard', 'en', 'Mustard'), ('mustard', 'pl', 'Gorczyca'),
  ('sesame', 'en', 'Sesame'), ('sesame', 'pl', 'Sezam'),
  ('sulphites', 'en', 'Sulphites'), ('sulphites', 'pl', 'Siarczyny'),
  ('lupin', 'en', 'Lupin'), ('lupin', 'pl', 'Łubin');

INSERT INTO food.diet_type (code, sort_order) VALUES
  ('vegan', 1), ('vegetarian', 2), ('pescatarian', 3),
  ('gluten_free', 4), ('dairy_free', 5), ('keto', 6);

INSERT INTO food.diet_type_translation (diet_type_code, locale, name) VALUES
  ('vegan', 'en', 'Vegan'), ('vegan', 'pl', 'Wegańska'),
  ('vegetarian', 'en', 'Vegetarian'), ('vegetarian', 'pl', 'Wegetariańska'),
  ('pescatarian', 'en', 'Pescatarian'), ('pescatarian', 'pl', 'Pescetariańska'),
  ('gluten_free', 'en', 'Gluten-free'), ('gluten_free', 'pl', 'Bezglutenowa'),
  ('dairy_free', 'en', 'Dairy-free'), ('dairy_free', 'pl', 'Bez nabiału'),
  ('keto', 'en', 'Keto'), ('keto', 'pl', 'Keto');

-- Seeded categories have no creator (created_by is null).
INSERT INTO food.ingredient_category (code) VALUES
  ('vegetables'), ('fruit'), ('spices'), ('oils'), ('meat'), ('fish'), ('dairy'), ('grains');

INSERT INTO food.ingredient_category_translation (ingredient_category_code, locale, name) VALUES
  ('vegetables', 'en', 'Vegetables'), ('vegetables', 'pl', 'Warzywa'),
  ('fruit', 'en', 'Fruit'), ('fruit', 'pl', 'Owoce'),
  ('spices', 'en', 'Spices'), ('spices', 'pl', 'Przyprawy'),
  ('oils', 'en', 'Oils'), ('oils', 'pl', 'Oleje'),
  ('meat', 'en', 'Meat'), ('meat', 'pl', 'Mięso'),
  ('fish', 'en', 'Fish'), ('fish', 'pl', 'Ryby'),
  ('dairy', 'en', 'Dairy'), ('dairy', 'pl', 'Nabiał'),
  ('grains', 'en', 'Grains'), ('grains', 'pl', 'Zboża');
