-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Unified units (OG-333, ADR 0065). The database stores every quantity in one of these three
-- units. Display units and their factors live in code (packages/units), never in the database.
-- The table is a server-wide library: every signed-in user reads it, no one writes it at runtime.
CREATE TABLE food.unit (
  code text PRIMARY KEY CHECK (code IN ('g', 'ml', 'piece')),
  kind text NOT NULL CHECK (kind IN ('mass', 'volume', 'count'))
);
SELECT public.offgrid_declare_scope('food', 'unit', 'shared');

INSERT INTO food.unit (code, kind) VALUES
  ('g', 'mass'),
  ('ml', 'volume'),
  ('piece', 'count');
