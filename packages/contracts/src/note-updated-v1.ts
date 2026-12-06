// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { noteUpdatedPayloadSchema } from "./note-updated-payload-schema.js";

export const noteUpdatedV1 = defineEvent({
  name: "note-updated-v1",
  version: 1,
  schema: noteUpdatedPayloadSchema,
});
