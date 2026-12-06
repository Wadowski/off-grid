// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteTagSchema } from "./note-tag-schema.js";

export const noteTagCountListSchema = z.object({
  tags: z.array(
    z.strictObject({
      tag: noteTagSchema,
      count: z.number().int().min(0),
    }),
  ),
});
