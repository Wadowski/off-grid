// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { fileVersionIdSchema } from "./file-version-id-schema.js";

export const contentTicketRequestSchema = z
  .object({
    disposition: z.enum(["attachment", "inline"]),
    versionId: fileVersionIdSchema.optional(),
  })
  .strict();
