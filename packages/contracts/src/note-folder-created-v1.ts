// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteFolderCreatedPayloadSchema } from "./note-folder-created-payload-schema.js";

export const noteFolderCreatedV1 = defineEvent({
  name: "note-folder-created-v1",
  version: 1,
  schema: noteFolderCreatedPayloadSchema,
});
