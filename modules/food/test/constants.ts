// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE food.meal, food.meal_version CASCADE;
TRUNCATE food.ingredient CASCADE;
TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter`;
