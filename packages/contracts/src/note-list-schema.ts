// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteListItemSchema } from "./note-list-item-schema.js";

export const noteListSchema = z.object({
  items: z.array(noteListItemSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
  total: z.number().int().min(0),
});
