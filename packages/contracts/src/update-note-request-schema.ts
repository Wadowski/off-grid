// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteColorSchema } from "./note-color-schema.js";
import { noteContentSchema } from "./note-content-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";

export const updateNoteRequestSchema = z
  .strictObject({
    expectedVersion: z.number().int().min(1),
    title: noteTitleSchema.optional(),
    content: noteContentSchema.optional(),
    color: noteColorSchema.nullable().optional(),
  })
  .refine(
    (request) =>
      request.title !== undefined || request.content !== undefined || request.color !== undefined,
    "At least one of title, content and color must be set.",
  );
