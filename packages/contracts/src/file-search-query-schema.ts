// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import {
  FILE_SEARCH_DEFAULT_LIMIT,
  FILE_SEARCH_MAX_DRIVE_IDS,
  FILE_SEARCH_MAX_LIMIT,
  FILE_SEARCH_MAX_QUERY_LENGTH,
} from "./constants.js";
import { driveIdSchema } from "./drive-id-schema.js";

const driveIdsFromQuery = (value: unknown): unknown => {
  if (value === undefined) {
    return undefined;
  }
  return Array.isArray(value) ? value : [value];
};

export const fileSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(FILE_SEARCH_MAX_QUERY_LENGTH),
  driveId: z.preprocess(
    driveIdsFromQuery,
    z.array(driveIdSchema).min(1).max(FILE_SEARCH_MAX_DRIVE_IDS).optional(),
  ),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(FILE_SEARCH_MAX_LIMIT)
    .default(FILE_SEARCH_DEFAULT_LIMIT),
  cursor: z.string().min(1).max(512).optional(),
  includeFolders: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .default(false),
});
