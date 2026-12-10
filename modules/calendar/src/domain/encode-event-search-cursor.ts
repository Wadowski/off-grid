// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventSearchCursor } from "../types.js";

export const encodeEventSearchCursor = (cursor: EventSearchCursor): string =>
  Buffer.from(
    [
      ...(cursor.phase === undefined ? [] : [cursor.phase]),
      cursor.startsAt.toISOString(),
      cursor.eventId,
    ].join("|"),
  ).toString("base64url");
