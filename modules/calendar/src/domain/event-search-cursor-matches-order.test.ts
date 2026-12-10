// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { eventSearchCursorMatchesOrder } from "./event-search-cursor-matches-order.js";

const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const START_CURSOR = { startsAt: new Date("2026-11-18T09:00:00.000Z"), eventId: EVENT_ID };
const SEARCH_CURSOR = { ...START_CURSOR, phase: "upcoming" as const };

describe("eventSearchCursorMatchesOrder", () => {
  it("accepts a start cursor for the start order only", () => {
    expect(eventSearchCursorMatchesOrder(START_CURSOR, "start")).toBe(true);
    expect(eventSearchCursorMatchesOrder(START_CURSOR, "search")).toBe(false);
  });

  it("accepts a phased cursor for the search order only", () => {
    expect(eventSearchCursorMatchesOrder(SEARCH_CURSOR, "search")).toBe(true);
    expect(eventSearchCursorMatchesOrder(SEARCH_CURSOR, "start")).toBe(false);
  });
});
