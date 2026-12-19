// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listItemStatusSchema } from "./list-item-status-schema.js";
import { listItemTextSchema } from "./list-item-text-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const updateListItemRequestSchema = z
  .strictObject({
    expectedVersion: z.number().int().min(1),
    text: listItemTextSchema.optional(),
    status: listItemStatusSchema.optional(),
    assigneeUserId: uuidSchema.nullable().optional(),
  })
  .refine(
    (body) =>
      body.text !== undefined || body.status !== undefined || body.assigneeUserId !== undefined,
    "Give at least one of text, status and assigneeUserId.",
  );
