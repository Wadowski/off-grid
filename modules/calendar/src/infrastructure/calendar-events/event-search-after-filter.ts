// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventSearchCursor } from "../../types.js";

export const eventSearchAfterFilter = (
  after: EventSearchCursor | undefined,
  direction: "ascending" | "descending",
) => {
  if (after === undefined) {
    return {};
  }
  if (direction === "ascending") {
    return {
      OR: [
        { startsAt: { gt: after.startsAt } },
        { startsAt: after.startsAt, eventId: { gt: after.eventId } },
      ],
    };
  }
  return {
    OR: [
      { startsAt: { lt: after.startsAt } },
      { startsAt: after.startsAt, eventId: { lt: after.eventId } },
    ],
  };
};
