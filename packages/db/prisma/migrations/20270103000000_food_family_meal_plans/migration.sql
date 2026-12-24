-- SPDX-FileCopyrightText: 2026 Dominik Wadowski
-- SPDX-License-Identifier: FSL-1.1-ALv2

CREATE TABLE food.family_membership (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  is_member      boolean NOT NULL,
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('food', 'family_membership', 'family');

CREATE POLICY family_membership_own_rows ON food.family_membership
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE FUNCTION food.is_family_member(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT EXISTS (
      SELECT 1 FROM food.family_membership
       WHERE family_id = p_family_id
         AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND is_member
    );
  $fn$;
REVOKE ALL ON FUNCTION food.is_family_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION food.is_family_member(uuid) TO offgrid_app;

CREATE TABLE food.family_member_role (
  family_id      uuid    NOT NULL,
  user_id        uuid    NOT NULL,
  is_admin       boolean NOT NULL,
  source_version integer NOT NULL CHECK (source_version >= 1),
  PRIMARY KEY (family_id, user_id)
);
SELECT public.offgrid_declare_scope('food', 'family_member_role', 'family');

CREATE POLICY family_member_role_own_rows ON food.family_member_role
  FOR SELECT
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

CREATE FUNCTION food.is_family_admin(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT food.is_family_member(p_family_id) AND EXISTS (
      SELECT 1 FROM food.family_member_role
       WHERE family_id = p_family_id
         AND user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND is_admin
    );
  $fn$;
REVOKE ALL ON FUNCTION food.is_family_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION food.is_family_admin(uuid) TO offgrid_app;

CREATE TABLE food.user_directory (
  user_id        uuid    PRIMARY KEY,
  display_name   text    NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  avatar_file_id uuid,
  source_version integer NOT NULL CHECK (source_version >= 1)
);
SELECT public.offgrid_declare_scope('food', 'user_directory', 'user');

CREATE POLICY user_directory_co_member_read ON food.user_directory
  FOR SELECT
  USING (
    food.is_family_member(NULLIF(current_setting('app.family_id', true), '')::uuid)
    AND EXISTS (
      SELECT 1 FROM food.family_membership member
       WHERE member.family_id = NULLIF(current_setting('app.family_id', true), '')::uuid
         AND member.user_id = user_directory.user_id
         AND member.is_member
    )
  );

CREATE TABLE food.user_time_zone (
  user_id        uuid    PRIMARY KEY,
  time_zone      text    NOT NULL CHECK (char_length(time_zone) BETWEEN 1 AND 64),
  source_version integer NOT NULL CHECK (source_version >= 1)
);
SELECT public.offgrid_declare_scope('food', 'user_time_zone', 'user');

CREATE POLICY user_time_zone_co_member_read ON food.user_time_zone
  FOR SELECT
  USING (
    food.is_family_member(NULLIF(current_setting('app.family_id', true), '')::uuid)
    AND EXISTS (
      SELECT 1 FROM food.family_membership member
       WHERE member.family_id = NULLIF(current_setting('app.family_id', true), '')::uuid
         AND member.user_id = user_time_zone.user_id
         AND member.is_member
    )
  );

CREATE TABLE food.meal_plan_access (
  family_id      uuid        NOT NULL,
  member_user_id uuid        NOT NULL,
  access_type    text        NOT NULL CHECK (access_type IN ('view', 'edit')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (family_id, member_user_id)
);
SELECT public.offgrid_declare_scope('food', 'meal_plan_access', 'family');
DROP POLICY meal_plan_access_scope ON food.meal_plan_access;

CREATE POLICY meal_plan_access_member_read ON food.meal_plan_access
  FOR SELECT
  USING (food.is_family_member(family_id));
CREATE POLICY meal_plan_access_admin_insert ON food.meal_plan_access
  FOR INSERT
  WITH CHECK (food.is_family_admin(family_id));
CREATE POLICY meal_plan_access_admin_update ON food.meal_plan_access
  FOR UPDATE
  USING (food.is_family_admin(family_id))
  WITH CHECK (food.is_family_admin(family_id));

CREATE FUNCTION food.can_edit_family_plan(p_family_id uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $fn$
    SELECT food.is_family_member(p_family_id) AND NOT EXISTS (
      SELECT 1 FROM food.meal_plan_access
       WHERE family_id = p_family_id
         AND member_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
         AND access_type = 'view'
    );
  $fn$;
REVOKE ALL ON FUNCTION food.can_edit_family_plan(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION food.can_edit_family_plan(uuid) TO offgrid_app;

CREATE POLICY meal_plan_family_read ON food.meal_plan
  FOR SELECT
  USING (family_id IS NOT NULL AND food.is_family_member(family_id));
CREATE POLICY meal_plan_family_insert ON food.meal_plan
  FOR INSERT
  WITH CHECK (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));
CREATE POLICY meal_plan_family_update ON food.meal_plan
  FOR UPDATE
  USING (family_id IS NOT NULL AND food.can_edit_family_plan(family_id))
  WITH CHECK (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));
CREATE POLICY meal_plan_family_delete ON food.meal_plan
  FOR DELETE
  USING (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));

CREATE POLICY meal_plan_item_family_read ON food.meal_plan_item
  FOR SELECT
  USING (family_id IS NOT NULL AND food.is_family_member(family_id));
CREATE POLICY meal_plan_item_family_insert ON food.meal_plan_item
  FOR INSERT
  WITH CHECK (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));
CREATE POLICY meal_plan_item_family_update ON food.meal_plan_item
  FOR UPDATE
  USING (family_id IS NOT NULL AND food.can_edit_family_plan(family_id))
  WITH CHECK (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));
CREATE POLICY meal_plan_item_family_delete ON food.meal_plan_item
  FOR DELETE
  USING (family_id IS NOT NULL AND food.can_edit_family_plan(family_id));

ALTER TABLE food.meal_plan_item ADD CONSTRAINT meal_plan_item_id_owner_id_key UNIQUE (id, owner_id);

CREATE TABLE food.meal_plan_item_assignee (
  meal_plan_item_id uuid          NOT NULL,
  member_user_id    uuid          NOT NULL,
  family_id         uuid          NOT NULL,
  servings          numeric(6,2)  CHECK (servings > 0 AND servings <= 1000),
  PRIMARY KEY (meal_plan_item_id, member_user_id),
  FOREIGN KEY (meal_plan_item_id, family_id)
    REFERENCES food.meal_plan_item (id, owner_id) ON DELETE CASCADE
);
SELECT public.offgrid_declare_scope('food', 'meal_plan_item_assignee', 'family');
DROP POLICY meal_plan_item_assignee_scope ON food.meal_plan_item_assignee;

CREATE POLICY meal_plan_item_assignee_member_read ON food.meal_plan_item_assignee
  FOR SELECT
  USING (food.is_family_member(family_id));
CREATE POLICY meal_plan_item_assignee_editor_insert ON food.meal_plan_item_assignee
  FOR INSERT
  WITH CHECK (food.can_edit_family_plan(family_id));
CREATE POLICY meal_plan_item_assignee_editor_delete ON food.meal_plan_item_assignee
  FOR DELETE
  USING (food.can_edit_family_plan(family_id));
