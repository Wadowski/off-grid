// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteEventPayloadSchema } from "./note-event-payload-schema.js";

export const noteCreatedV1 = defineEvent({
  name: "note-created-v1",
  version: 1,
  schema: noteEventPayloadSchema,
});
