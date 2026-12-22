-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

-- Lists the users that have source links of one source type, a page at a time, for the nightly
-- reconcile job (OG-345). The job runs without a user context, so it needs this definer function:
-- a plain query would see no rows under row level security. It exposes user ids only.
CREATE FUNCTION calendar.source_link_users(p_source_type text, p_after uuid, p_batch integer)
RETURNS TABLE (user_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = calendar, pg_temp
AS $$
  SELECT DISTINCT sl.user_id
  FROM calendar.source_link sl
  WHERE sl.source_type = p_source_type
    AND (p_after IS NULL OR sl.user_id > p_after)
  ORDER BY sl.user_id
  LIMIT p_batch
$$;

GRANT EXECUTE ON FUNCTION calendar.source_link_users(text, uuid, integer) TO offgrid_app;
