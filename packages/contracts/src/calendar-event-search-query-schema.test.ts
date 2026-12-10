// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { calendarEventSearchQuerySchema } from "./calendar-event-search-query-schema.js";

describe("calendarEventSearchQuerySchema", () => {
  it("defaults the limit and the order and leaves the other fields out", () => {
    expect(calendarEventSearchQuerySchema.parse({})).toEqual({ limit: 25, order: "start" });
  });

  it("trims the query and reads the limit from a string", () => {
    expect(calendarEventSearchQuerySchema.parse({ query: "  dentist ", limit: "10" })).toEqual({
      query: "dentist",
      limit: 10,
      order: "start",
    });
  });

  it("accepts the search order", () => {
    expect(calendarEventSearchQuerySchema.parse({ order: "search" })).toEqual({
      limit: 25,
      order: "search",
    });
  });

  it.each([
    { limit: "0" },
    { limit: "51" },
    { limit: "1.5" },
    { from: "tomorrow" },
    { query: "a".repeat(201) },
    { cursor: "" },
    { order: "relevance" },
  ])("rejects %j", (input) => {
    expect(calendarEventSearchQuerySchema.safeParse(input).success).toBe(false);
  });
});
