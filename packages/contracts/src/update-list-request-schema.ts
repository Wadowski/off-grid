// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { listTitleSchema } from "./list-title-schema.js";

export const updateListRequestSchema = z
  .strictObject({
    title: listTitleSchema.optional(),
    archived: z.boolean().optional(),
    expectedVersion: z.number().int().min(1),
  })
  .refine(
    (body) => body.title !== undefined || body.archived !== undefined,
    "Give a title or an archived flag to change.",
  );
