-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE lists.list_share_counter (
  list_id             uuid    NOT NULL,
  shared_with_user_id uuid    NOT NULL,
  family_id           uuid,
  user_id             uuid,
  owner_id            uuid    GENERATED ALWAYS AS (COALESCE(family_id, user_id)) STORED,
  last_version        integer NOT NULL CHECK (last_version >= 1),
  PRIMARY KEY (list_id, shared_with_user_id),
  FOREIGN KEY (list_id, owner_id) REFERENCES lists.list (list_id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('lists', 'list_share_counter', 'family-or-user');

CREATE POLICY list_share_counter_family_member_access ON lists.list_share_counter
  FOR ALL
  USING (family_id IS NOT NULL AND lists.is_family_member(family_id))
  WITH CHECK (family_id IS NOT NULL AND lists.is_family_member(family_id));

ALTER TABLE lists.list_access ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version >= 1);

INSERT INTO lists.list_share_counter (list_id, shared_with_user_id, family_id, user_id, last_version)
SELECT list_id, shared_with_user_id, family_id, user_id, version FROM lists.list_access;

-- The version of a share comes from list_share_counter, which is kept when a share is
-- deleted and goes away only with the list, so a delete and a new share of the same pair
-- keep counting upwards. The relations projection orders the share events by it. The
-- function runs with the rights of the caller.
CREATE FUNCTION lists.assign_list_share_version() RETURNS trigger
  LANGUAGE plpgsql
  AS $fn$
  BEGIN
    IF TG_OP = 'UPDATE' THEN
      IF NEW.access_type = OLD.access_type THEN
        NEW.version := OLD.version;
        RETURN NEW;
      END IF;
    END IF;
    INSERT INTO lists.list_share_counter (list_id, shared_with_user_id, family_id, user_id, last_version)
    VALUES (NEW.list_id, NEW.shared_with_user_id, NEW.family_id, NEW.user_id, 1)
    ON CONFLICT (list_id, shared_with_user_id)
      DO UPDATE SET last_version = lists.list_share_counter.last_version + 1
    RETURNING last_version INTO NEW.version;
    RETURN NEW;
  END;
  $fn$;

CREATE TRIGGER list_access_assign_version
  BEFORE INSERT OR UPDATE ON lists.list_access
  FOR EACH ROW EXECUTE FUNCTION lists.assign_list_share_version();
