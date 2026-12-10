// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { countLabel } from "./count-label.js";
import type { SearchResultItem, SearchSourceState } from "./types.js";

const itemsOf = (count: number): SearchResultItem[] =>
  Array.from({ length: count }, (_item, index) => ({
    sourceId: "events" as const,
    key: `events:${index}`,
    title: `Event ${index}`,
    subtitle: null,
    iconKind: "event" as const,
    target: { kind: "event" as const, eventId: `${index}` },
  }));

const stateOf = (count: number, hasMore: boolean): SearchSourceState => ({
  status: "ready",
  items: itemsOf(count),
  hasMore,
});

describe("countLabel", () => {
  it("shows the exact count up to five results with no next page", () => {
    expect(countLabel(stateOf(5, false))).toEqual({ atLeast: false, count: 5 });
    expect(countLabel(stateOf(2, false))).toEqual({ atLeast: false, count: 2 });
  });

  it("shows five and a plus once there are more than five results", () => {
    expect(countLabel(stateOf(6, false))).toEqual({ atLeast: true, count: 5 });
  });

  it("shows five and a plus when the source has a next page", () => {
    expect(countLabel(stateOf(5, true))).toEqual({ atLeast: true, count: 5 });
  });
});
