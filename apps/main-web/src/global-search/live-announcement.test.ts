// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { liveAnnouncement } from "./live-announcement.js";
import type { SearchGroup } from "./types.js";

const labelOf = (sourceId: "events" | "notes" | "files"): SearchGroup["labelTextId"] => {
  if (sourceId === "events") {
    return "shell.search.groups.events";
  }
  return sourceId === "notes" ? "shell.search.groups.notes" : "shell.search.groups.files";
};

const groupOf = (
  sourceId: "events" | "notes" | "files",
  status: SearchGroup["status"],
  count: number,
): SearchGroup => ({
  sourceId,
  labelTextId: labelOf(sourceId),
  status,
  hasMore: false,
  items: Array.from({ length: count }, (_item, index) => ({
    sourceId,
    key: `${sourceId}:${index}`,
    title: "t",
    subtitle: null,
    iconKind: "event" as const,
    target: { kind: "event" as const, eventId: `${index}` },
  })),
});

describe("liveAnnouncement", () => {
  it("announces nothing without a query or while a query is pending", () => {
    expect(liveAnnouncement([groupOf("events", "ready", 2)], false, false)).toBeNull();
    expect(liveAnnouncement([groupOf("events", "ready", 2)], true, true)).toBeNull();
  });

  it("announces the number of results", () => {
    expect(
      liveAnnouncement([groupOf("events", "ready", 2), groupOf("files", "ready", 1)], false, true),
    ).toEqual({ textId: "shell.search.resultsFound", count: 3 });
  });

  it("announces a failed source when nothing else matched", () => {
    expect(
      liveAnnouncement([groupOf("events", "ready", 0), groupOf("files", "error", 0)], false, true),
    ).toEqual({ textId: "shell.search.failed.files" });
  });

  it("announces a failed notes source by name", () => {
    expect(
      liveAnnouncement([groupOf("events", "ready", 0), groupOf("notes", "error", 0)], false, true),
    ).toEqual({ textId: "shell.search.failed.notes" });
  });

  it("announces no results once every source has answered", () => {
    expect(
      liveAnnouncement([groupOf("events", "ready", 0), groupOf("files", "ready", 0)], false, true),
    ).toEqual({ textId: "shell.search.noResults" });
  });
});
