// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { eventTitleSchema } from "./calendar-event-fields-schema.js";
import { fileNameSchema } from "./file-name-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const crossEntityLinkEndSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("calendar-event"),
    id: uuidSchema,
    title: eventTitleSchema,
  }),
  z.object({
    type: z.literal("file"),
    id: uuidSchema,
    title: fileNameSchema,
    isFolder: z.boolean(),
    driveId: uuidSchema,
  }),
  z.object({
    type: z.literal("note"),
    id: uuidSchema,
    title: noteTitleSchema,
  }),
]);
