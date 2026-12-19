// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemSuggestionSchema } from "./list-item-suggestion-schema.js";

export const listItemSuggestionPageSchema = z.object({
  items: z.array(listItemSuggestionSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});
