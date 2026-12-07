// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { noteFolderCreatedV1, noteFolderUpdatedV1 } from "@offgrid/contracts";
import type { EventOf } from "@offgrid/event-bus";

export const deletedAtOfNoteFolderEvent = (
  event: EventOf<typeof noteFolderCreatedV1> | EventOf<typeof noteFolderUpdatedV1>,
): Date | null =>
  "deletedAt" in event.payload && event.payload.deletedAt !== null
    ? new Date(event.payload.deletedAt)
    : null;
