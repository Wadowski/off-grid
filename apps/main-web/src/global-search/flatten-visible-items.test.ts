// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { flattenVisibleItems } from "./flatten-visible-items.js";
import type { SearchGroup, SearchResultItem } from "./types.js";

const itemOf = (sourceId: "events" | "files", index: number): SearchResultItem => ({
  sourceId,
  key: `${sourceId}:${index}`,
  title: `${sourceId} ${index}`,
  subtitle: null,
  iconKind: sourceId === "events" ? "event" : "pdf",
  target:
    sourceId === "events"
      ? { kind: "event", eventId: `${index}` }
      : { kind: "file", driveId: "d", fileId: `${index}` },
});

const groupsOf = (): SearchGroup[] => [
  {
    sourceId: "events",
    labelTextId: "shell.search.groups.events",
    status: "ready",
    hasMore: false,
    items: [itemOf("events", 0), itemOf("events", 1)],
  },
  {
    sourceId: "files",
    labelTextId: "shell.search.groups.files",
    status: "ready",
    hasMore: false,
    items: [itemOf("files", 0)],
  },
];

describe("flattenVisibleItems", () => {
  it("lists the rows of every group in display order for the all tab", () => {
    expect(flattenVisibleItems(groupsOf(), "all").map((item) => item.key)).toEqual([
      "events:0",
      "events:1",
      "files:0",
    ]);
  });

  it("lists only the rows of the selected type", () => {
    expect(flattenVisibleItems(groupsOf(), "files").map((item) => item.key)).toEqual(["files:0"]);
  });
});
