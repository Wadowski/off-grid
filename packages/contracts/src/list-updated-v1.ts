// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listUpdatedPayloadSchema } from "./list-event-payload-schema.js";

export const listUpdatedV1 = defineEvent({
  name: "list-updated-v1",
  version: 1,
  schema: listUpdatedPayloadSchema,
});
