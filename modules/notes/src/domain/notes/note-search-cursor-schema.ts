// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

export const noteSearchCursorSchema = z.strictObject({
  kind: z.literal("search"),
  offset: z.number().int().min(0),
  queryDigest: z.string().length(64),
});
