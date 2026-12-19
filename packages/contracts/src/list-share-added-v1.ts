// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { listShareAddedPayloadSchema } from "./list-share-added-payload-schema.js";

export const listShareAddedV1 = defineEvent({
  name: "list-share-added-v1",
  version: 1,
  schema: listShareAddedPayloadSchema,
});
