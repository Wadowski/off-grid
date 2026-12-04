-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

ALTER TABLE relations.cross_entity_link
  DROP CONSTRAINT cross_entity_link_source_type_check,
  DROP CONSTRAINT cross_entity_link_target_type_check,
  ADD CONSTRAINT cross_entity_link_source_type_check CHECK (source_type IN ('calendar-event', 'file')),
  ADD CONSTRAINT cross_entity_link_target_type_check CHECK (target_type IN ('calendar-event', 'file'));
