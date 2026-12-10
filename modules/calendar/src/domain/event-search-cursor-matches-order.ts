// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventSearchCursor, EventSearchOrder } from "../types.js";

export const eventSearchCursorMatchesOrder = (
  cursor: EventSearchCursor,
  order: EventSearchOrder,
): boolean => (cursor.phase !== undefined) === (order === "search");
