// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemTextSchema } from "./list-item-text-schema.js";

export const listItemSuggestionSchema = z.object({
  text: listItemTextSchema,
  useCount: z.number().int().min(1),
});
