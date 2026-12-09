// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatNoteTimestamp } from "./format-note-timestamp.js";

describe("formatNoteTimestamp", () => {
  const now = new Date(2026, 9, 25, 15, 30);

  it("shows the time for a note updated today", () => {
    expect(formatNoteTimestamp(new Date(2026, 9, 25, 9, 5), now, "en-US", "Yesterday")).toMatch(
      /9:05/,
    );
  });

  it("shows the yesterday label for a note updated the day before", () => {
    expect(formatNoteTimestamp(new Date(2026, 9, 24, 20, 0), now, "en-US", "Yesterday")).toBe(
      "Yesterday",
    );
  });

  it("shows the month and day for an older note in the same year", () => {
    expect(formatNoteTimestamp(new Date(2026, 9, 1), now, "en-US", "Yesterday")).toBe("Oct 1");
  });

  it("adds the year for a note from another year", () => {
    expect(formatNoteTimestamp(new Date(2025, 0, 3), now, "en-US", "Yesterday")).toBe(
      "Jan 3, 2025",
    );
  });
});
