// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteFolderUpdatedPayloadSchema } from "./note-folder-updated-payload-schema.js";

export const noteFolderUpdatedV1 = defineEvent({
  name: "note-folder-updated-v1",
  version: 1,
  schema: noteFolderUpdatedPayloadSchema,
});
