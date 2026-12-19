// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteTitleSchema } from "./note-title-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const noteLinkableKind = {
  type: "note",
  endSchema: z.object({
    type: z.literal("note"),
    id: uuidSchema,
    title: noteTitleSchema,
  }),
  linksWith: ["calendar-event", "file", "list"],
} as const;
