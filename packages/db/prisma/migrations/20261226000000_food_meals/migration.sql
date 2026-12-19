-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE food.meal (
  id                      uuid        PRIMARY KEY,
  created_by              uuid        NOT NULL,
  current_version_id      uuid        NOT NULL,
  forked_from_version_id  uuid,
  title_key               text        NOT NULL CHECK (char_length(title_key) BETWEEN 1 AND 100),
  archived_at             timestamptz,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),
  version                 integer     NOT NULL DEFAULT 1 CHECK (version >= 1)
);
SELECT public.offgrid_declare_scope('food', 'meal', 'shared');
GRANT INSERT, UPDATE ON food.meal TO offgrid_app;
CREATE INDEX meal_title_key_id_idx ON food.meal (title_key, id);
CREATE INDEX meal_created_by_idx ON food.meal (created_by);
CREATE INDEX meal_forked_from_version_id_idx ON food.meal (forked_from_version_id);

CREATE TABLE food.meal_version (
  id             uuid        PRIMARY KEY,
  meal_id        uuid        NOT NULL REFERENCES food.meal (id) DEFERRABLE INITIALLY DEFERRED,
  version_number integer     NOT NULL CHECK (version_number >= 1),
  title          text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  description    text        CHECK (char_length(description) <= 5000),
  servings       integer     NOT NULL CHECK (servings BETWEEN 1 AND 1000),
  prep_minutes   integer     CHECK (prep_minutes BETWEEN 0 AND 10080),
  cook_minutes   integer     CHECK (cook_minutes BETWEEN 0 AND 10080),
  difficulty     text        CHECK (difficulty IN ('easy', 'medium', 'hard')),
  cover_file_id  uuid,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (meal_id, version_number)
);
SELECT public.offgrid_declare_scope('food', 'meal_version', 'shared');
GRANT INSERT ON food.meal_version TO offgrid_app;

ALTER TABLE food.meal
  ADD CONSTRAINT meal_current_version_id_fkey
  FOREIGN KEY (current_version_id) REFERENCES food.meal_version (id) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE food.meal
  ADD CONSTRAINT meal_forked_from_version_id_fkey
  FOREIGN KEY (forked_from_version_id) REFERENCES food.meal_version (id);

CREATE TABLE food.meal_version_ingredient (
  meal_version_id uuid          NOT NULL REFERENCES food.meal_version (id),
  sort_order      integer       NOT NULL CHECK (sort_order >= 0),
  ingredient_id   uuid          NOT NULL REFERENCES food.ingredient (id),
  quantity        numeric(12,4) NOT NULL CHECK (quantity > 0),
  note            text          CHECK (char_length(note) <= 200),
  optional        boolean       NOT NULL DEFAULT false,
  PRIMARY KEY (meal_version_id, sort_order)
);
SELECT public.offgrid_declare_scope('food', 'meal_version_ingredient', 'shared');
GRANT INSERT ON food.meal_version_ingredient TO offgrid_app;
CREATE INDEX meal_version_ingredient_ingredient_id_idx ON food.meal_version_ingredient (ingredient_id);

CREATE TABLE food.meal_translation (
  meal_version_id uuid NOT NULL REFERENCES food.meal_version (id),
  locale          text NOT NULL CHECK (locale IN ('en', 'pl')),
  title           text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  description     text CHECK (char_length(description) <= 5000),
  PRIMARY KEY (meal_version_id, locale)
);
SELECT public.offgrid_declare_scope('food', 'meal_translation', 'shared');
GRANT INSERT ON food.meal_translation TO offgrid_app;
