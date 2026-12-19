// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { normalizeListItemText } from "./normalize-list-item-text.js";

export const LIST_ITEM_SUGGESTION_DEFAULT_LIMIT = 10;

export const LIST_ITEM_SUGGESTION_MAX_LIMIT = 50;

export const listItemSuggestionListQuerySchema = z.strictObject({
  q: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .refine((text) => normalizeListItemText(text).length > 0),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(LIST_ITEM_SUGGESTION_MAX_LIMIT)
    .default(LIST_ITEM_SUGGESTION_DEFAULT_LIMIT),
  cursor: z.string().min(1).max(512).optional(),
});
