// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";
import { z } from "zod";

export const LIST_VERSION_CONFLICT_MESSAGE = "The list was changed in the meantime.";

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const LISTS_TRASH_PURGE_INTERVAL_MS = DAY_MS;

export const LISTS_TRASH_PURGE_FIRST_RUN_DELAY_MS = 2 * 60 * 1000;

export const LISTS_TRASH_PURGE_PAGE_SIZE = 100;

export const LIST_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
} as const;

export const listCursorSchema = z.strictObject({
  sortValue: z.iso.datetime(),
  id: z.uuid(),
});
