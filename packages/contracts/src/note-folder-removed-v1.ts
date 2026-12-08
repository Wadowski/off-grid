// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteFolderRemovedPayloadSchema } from "./note-folder-removed-payload-schema.js";

export const noteFolderRemovedV1 = defineEvent({
  name: "note-folder-removed-v1",
  version: 1,
  schema: noteFolderRemovedPayloadSchema,
});
