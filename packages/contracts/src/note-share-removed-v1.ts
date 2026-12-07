// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteShareRemovedPayloadSchema } from "./note-share-removed-payload-schema.js";

export const noteShareRemovedV1 = defineEvent({
  name: "note-share-removed-v1",
  version: 1,
  schema: noteShareRemovedPayloadSchema,
});
