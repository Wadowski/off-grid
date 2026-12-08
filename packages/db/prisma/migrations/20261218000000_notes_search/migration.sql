-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE INDEX note_search_idx ON notes.note
  USING GIN (to_tsvector('simple', title || ' ' || content));
