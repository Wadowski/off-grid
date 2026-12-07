// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { noteCreatedV1, noteUpdatedV1 } from "@offgrid/contracts";
import type { EventOf } from "@offgrid/event-bus";

export const deletedAtOfNoteEvent = (
  event: EventOf<typeof noteCreatedV1> | EventOf<typeof noteUpdatedV1>,
): Date | null =>
  "deletedAt" in event.payload && event.payload.deletedAt !== null
    ? new Date(event.payload.deletedAt)
    : null;
