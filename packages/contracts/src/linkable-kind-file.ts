// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileNameSchema } from "./file-name-schema.js";
import { uuidSchema } from "./uuid-schema.js";

export const fileLinkableKind = {
  type: "file",
  endSchema: z.object({
    type: z.literal("file"),
    id: uuidSchema,
    title: fileNameSchema,
    isFolder: z.boolean(),
    driveId: uuidSchema,
  }),
  linksWith: ["calendar-event", "file", "list", "note"],
} as const;
