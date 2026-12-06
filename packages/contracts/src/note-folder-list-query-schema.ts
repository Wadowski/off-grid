// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteBooleanQuerySchema } from "./note-boolean-query-schema.js";
import { noteScopeSchema } from "./note-scope-schema.js";

export const noteFolderListQuerySchema = z.strictObject({
  scope: noteScopeSchema.optional(),
  trashed: noteBooleanQuerySchema.default(false),
});
