// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileNameSchema } from "./file-name-schema.js";
import { folderSchema, regularFileSchema } from "./file-schema.js";

const fileSearchFileHitSchema = regularFileSchema.pick({
  id: true,
  driveId: true,
  name: true,
  isFolder: true,
  mimeType: true,
  size: true,
  updatedAt: true,
});

const fileSearchFolderHitSchema = folderSchema
  .pick({
    id: true,
    driveId: true,
    name: true,
    isFolder: true,
    updatedAt: true,
  })
  .extend({
    parentPath: z.array(fileNameSchema),
  });

const fileSearchHitSchema = z.discriminatedUnion("isFolder", [
  fileSearchFileHitSchema,
  fileSearchFolderHitSchema,
]);

export const fileSearchResultSchema = z.object({
  items: z.array(fileSearchHitSchema),
  nextCursor: z.string().min(1).max(512).nullable(),
});
