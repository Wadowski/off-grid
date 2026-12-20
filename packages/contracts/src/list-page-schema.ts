// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listSummarySchema } from "./list-summary-schema.js";

export const listPageSchema = z.object({
  items: z.array(listSummarySchema),
  nextCursor: z.string().min(1).max(512).nullable(),
  total: z.number().int().min(0),
});
