// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteShareTargetSchema } from "./note-share-target-schema.js";

export const noteShareTargetListSchema = z.object({
  users: z.array(noteShareTargetSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});
