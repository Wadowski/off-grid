// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listShareTargetSchema } from "./list-share-target-schema.js";

export const listShareTargetListSchema = z.object({
  users: z.array(listShareTargetSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});
