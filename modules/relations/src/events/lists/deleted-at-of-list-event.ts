// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { listCreatedV1, listUpdatedV1 } from "@offgrid/contracts";
import type { EventOf } from "@offgrid/event-bus";

export const deletedAtOfListEvent = (
  event: EventOf<typeof listCreatedV1> | EventOf<typeof listUpdatedV1>,
): Date | null =>
  "deletedAt" in event.payload && event.payload.deletedAt !== null
    ? new Date(event.payload.deletedAt)
    : null;
