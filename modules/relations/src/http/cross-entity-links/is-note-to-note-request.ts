// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const noteToNoteRequestSchema = z.object({
  sourceType: z.literal("note"),
  targetType: z.literal("note"),
});

export const isNoteToNoteRequest = (body: unknown): boolean =>
  noteToNoteRequestSchema.safeParse(body).success;
