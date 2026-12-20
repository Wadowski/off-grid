-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE food.meal_version_step (
  meal_version_id         uuid    NOT NULL REFERENCES food.meal_version (id),
  sort_order              integer NOT NULL CHECK (sort_order >= 0),
  instruction             text    NOT NULL CHECK (char_length(instruction) BETWEEN 1 AND 2000),
  duration_minutes        integer CHECK (duration_minutes BETWEEN 0 AND 10080),
  prep_lead_time_minutes  integer CHECK (prep_lead_time_minutes BETWEEN 1 AND 20160),
  prep_label              text    CHECK (char_length(prep_label) BETWEEN 1 AND 100),
  PRIMARY KEY (meal_version_id, sort_order),
  CHECK ((prep_lead_time_minutes IS NULL) = (prep_label IS NULL))
);
SELECT public.offgrid_declare_scope('food', 'meal_version_step', 'shared');
GRANT INSERT ON food.meal_version_step TO offgrid_app;

CREATE TABLE food.meal_version_image (
  meal_version_id uuid    NOT NULL REFERENCES food.meal_version (id),
  sort_order      integer NOT NULL CHECK (sort_order >= 0),
  file_id         uuid    NOT NULL,
  caption         text    CHECK (char_length(caption) BETWEEN 1 AND 200),
  PRIMARY KEY (meal_version_id, sort_order)
);
SELECT public.offgrid_declare_scope('food', 'meal_version_image', 'shared');
GRANT INSERT ON food.meal_version_image TO offgrid_app;
