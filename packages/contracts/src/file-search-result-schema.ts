// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { regularFileSchema } from "./file-schema.js";

const fileSearchHitSchema = regularFileSchema.pick({
  id: true,
  driveId: true,
  name: true,
  mimeType: true,
  size: true,
  updatedAt: true,
});

export const fileSearchResultSchema = z.object({
  items: z.array(fileSearchHitSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});
