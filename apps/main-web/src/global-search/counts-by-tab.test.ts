// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { countsByTab } from "./counts-by-tab.js";
import type { SearchGroup, SearchResultItem } from "./types.js";

const itemsOf = (sourceId: "events" | "notes" | "files", count: number): SearchResultItem[] =>
  Array.from({ length: count }, (_item, index) => ({
    sourceId,
    key: `${sourceId}:${index}`,
    title: `Hit ${index}`,
    subtitle: null,
    iconKind: "event" as const,
    target: { kind: "event" as const, eventId: `${index}` },
  }));

const labelOf = (sourceId: "events" | "notes" | "files"): SearchGroup["labelTextId"] => {
  if (sourceId === "events") {
    return "shell.search.groups.events";
  }
  return sourceId === "notes" ? "shell.search.groups.notes" : "shell.search.groups.files";
};

const groupOf = (
  sourceId: "events" | "notes" | "files",
  count: number,
  hasMore = false,
): SearchGroup => ({
  sourceId,
  labelTextId: labelOf(sourceId),
  status: "ready",
  items: itemsOf(sourceId, count),
  hasMore,
});

describe("countsByTab", () => {
  it("keys each group's count label by its source tab", () => {
    expect(countsByTab([groupOf("events", 2), groupOf("notes", 1), groupOf("files", 6)])).toEqual({
      events: { atLeast: false, count: 2 },
      notes: { atLeast: false, count: 1 },
      files: { atLeast: true, count: 5 },
    });
  });

  it("marks a group with a next page as at least its shown count", () => {
    expect(countsByTab([groupOf("events", 3, true)])).toEqual({
      events: { atLeast: true, count: 3 },
    });
  });

  it("returns no counts when there are no groups", () => {
    expect(countsByTab([])).toEqual({});
  });
});
