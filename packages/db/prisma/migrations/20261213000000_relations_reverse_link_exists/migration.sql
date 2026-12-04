-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- A link joins two ends in one stored direction. Row-level policies hide a link row that the
-- caller cannot see, for example a family-owned link when the caller acts as a user, so a
-- request for the opposite direction cannot see that row through the policy and would insert
-- a second link for the same two ends. This function answers only whether a link runs from
-- the target to the source, with no row data, so the caller can answer 409 instead. The
-- policy on relations.cross_entity_link is not widened.
CREATE FUNCTION relations.reverse_link_exists(
  p_source_type text,
  p_source_id uuid,
  p_target_type text,
  p_target_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = relations, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM relations.cross_entity_link
    WHERE source_type = p_target_type
      AND source_id = p_target_id
      AND target_type = p_source_type
      AND target_id = p_source_id
  );
$$;

REVOKE ALL ON FUNCTION relations.reverse_link_exists(text, uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION relations.reverse_link_exists(text, uuid, text, uuid) TO offgrid_app;
