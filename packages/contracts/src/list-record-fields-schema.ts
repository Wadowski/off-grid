// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileOwnerFieldsSchema } from "./file-owner-fields-schema.js";
import { listIdSchema } from "./list-id-schema.js";
import { listMentionSchema } from "./list-mention-schema.js";
import { listTitleSchema } from "./list-title-schema.js";
import { listTypeSchema } from "./list-type-schema.js";
import { timestampSchema } from "./timestamp-schema.js";

export const listRecordFieldsSchema = {
  id: listIdSchema,
  ...fileOwnerFieldsSchema,
  title: listTitleSchema,
  listType: listTypeSchema,
  archived: z.boolean(),
  deletedAt: timestampSchema.nullable(),
  mentions: z.array(listMentionSchema),
  version: z.number().int().min(1),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
};
