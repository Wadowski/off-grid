-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE calendar.user_time_zone
  ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version >= 1);
