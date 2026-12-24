// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE food.meal, food.meal_version CASCADE;
TRUNCATE food.meal_plan CASCADE;
TRUNCATE food.family_membership, food.family_member_role, food.user_directory, food.user_time_zone, food.meal_plan_access;
TRUNCATE food.ingredient CASCADE;
DELETE FROM food.meal_type_translation WHERE meal_type_code IN (SELECT code FROM food.meal_type WHERE created_by IS NOT NULL);
DELETE FROM food.meal_type WHERE created_by IS NOT NULL;
TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter`;
