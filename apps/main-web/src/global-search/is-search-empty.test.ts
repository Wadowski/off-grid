// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isSearchEmpty } from "./is-search-empty.js";
import type { SearchGroup, SearchSourceStatus } from "./types.js";

const groupWith = (status: SearchSourceStatus, count = 0): SearchGroup => ({
  sourceId: "events",
  labelTextId: "shell.search.groups.events",
  status,
  items: Array.from({ length: count }, (_item, index) => ({
    sourceId: "events" as const,
    key: `events:${index}`,
    title: `Hit ${index}`,
    subtitle: null,
    iconKind: "event" as const,
    target: { kind: "event" as const, eventId: `${index}` },
  })),
  hasMore: false,
});

describe("isSearchEmpty", () => {
  it("is empty when every source is ready with no items", () => {
    expect(isSearchEmpty([groupWith("ready"), groupWith("ready")], false)).toBe(true);
  });

  it("is not empty while a request is pending", () => {
    expect(isSearchEmpty([groupWith("ready")], true)).toBe(false);
  });

  it("is not empty when a source has items", () => {
    expect(isSearchEmpty([groupWith("ready", 1)], false)).toBe(false);
  });

  it("is not empty while a source is still loading or has failed", () => {
    expect(isSearchEmpty([groupWith("ready"), groupWith("loading")], false)).toBe(false);
    expect(isSearchEmpty([groupWith("ready"), groupWith("error")], false)).toBe(false);
  });
});
