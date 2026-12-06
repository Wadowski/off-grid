// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteShareAccessSchema } from "./note-share-access-schema.js";

export const updateNoteShareRequestSchema = z.strictObject({
  accessType: noteShareAccessSchema,
});
