// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listScopeSchema } from "./list-scope-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";

const listListSortSchema = z.enum(["updated", "created", "title"]);

export const listListQuerySchema = z.strictObject({
  cursor: z.string().min(1).max(512).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  sort: listListSortSchema.default("updated"),
  direction: z.enum(["asc", "desc"]).default("desc"),
  scope: listScopeSchema.optional(),
  familyId: z.uuid().optional(),
  listType: listTypeSchema.optional(),
  archived: noteBooleanQuerySchema.default(false),
  trashed: noteBooleanQuerySchema.default(false),
});
