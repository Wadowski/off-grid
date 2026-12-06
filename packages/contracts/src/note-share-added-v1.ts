// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteShareAddedPayloadSchema } from "./note-share-added-payload-schema.js";

export const noteShareAddedV1 = defineEvent({
  name: "note-share-added-v1",
  version: 1,
  schema: noteShareAddedPayloadSchema,
});
