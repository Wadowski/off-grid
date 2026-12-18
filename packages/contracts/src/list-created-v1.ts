// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listCreatedPayloadSchema } from "./list-event-payload-schema.js";

export const listCreatedV1 = defineEvent({
  name: "list-created-v1",
  version: 1,
  schema: listCreatedPayloadSchema,
});
