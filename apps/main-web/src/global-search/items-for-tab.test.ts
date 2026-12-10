// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { itemsForTab } from "./items-for-tab.js";
import type { SearchGroup, SearchResultItem } from "./types.js";

const group = (count: number): SearchGroup => ({
  sourceId: "events",
  labelTextId: "shell.search.groups.events",
  status: "ready",
  hasMore: false,
  items: Array.from({ length: count }, (_item, index): SearchResultItem => ({
    sourceId: "events",
    key: `events:${index}`,
    title: `Event ${index}`,
    subtitle: null,
    iconKind: "event",
    target: { kind: "event", eventId: `${index}` },
  })),
});

describe("itemsForTab", () => {
  it("shows at most five items in the all tab", () => {
    expect(itemsForTab(group(30), "all")).toHaveLength(5);
  });

  it("shows up to twenty-five items in a type tab", () => {
    expect(itemsForTab(group(30), "events")).toHaveLength(25);
    expect(itemsForTab(group(3), "events")).toHaveLength(3);
  });
});
