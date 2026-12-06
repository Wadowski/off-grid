// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteRemovedPayloadSchema } from "./note-removed-payload-schema.js";

export const noteRemovedV1 = defineEvent({
  name: "note-removed-v1",
  version: 1,
  schema: noteRemovedPayloadSchema,
});
