// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { uuidSchema } from "./uuid-schema.js";
import { listTitleSchema } from "./list-title-schema.js";

export const listLinkableKind = {
  type: "list",
  endSchema: z.object({
    type: z.literal("list"),
    id: uuidSchema,
    title: listTitleSchema,
  }),
  linksWith: ["calendar-event", "file", "note"],
} as const;
