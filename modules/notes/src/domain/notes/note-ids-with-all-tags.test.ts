// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteIdsWithAllTags } from "./note-ids-with-all-tags.js";

describe("noteIdsWithAllTags", () => {
  const rows = [
    { noteId: "a", tag: "food" },
    { noteId: "a", tag: "weekend" },
    { noteId: "b", tag: "food" },
  ];

  it("returns the notes that carry every tag", () => {
    expect(noteIdsWithAllTags(rows, ["food", "weekend"])).toEqual(["a"]);
  });

  it("returns the notes that carry one tag", () => {
    expect(noteIdsWithAllTags(rows, ["food"])).toEqual(["a", "b"]);
  });

  it("returns nothing when no note carries all tags", () => {
    expect(noteIdsWithAllTags(rows, ["gifts"])).toEqual([]);
  });
});
