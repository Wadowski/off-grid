// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const LIST_VERSION_CONFLICT_MESSAGE = "The list was changed in the meantime.";

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const LIST_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
} as const;

export const listCursorSchema = z.strictObject({
  sortValue: z.iso.datetime(),
  id: z.uuid(),
});
