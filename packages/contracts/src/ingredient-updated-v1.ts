// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { defineEvent } from "./define-event.js";
import { ingredientSnapshotPayloadSchema } from "./ingredient-event-payload-schema.js";

export const ingredientUpdatedV1 = defineEvent({
  name: "ingredient-updated-v1",
  version: 1,
  schema: ingredientSnapshotPayloadSchema,
});
