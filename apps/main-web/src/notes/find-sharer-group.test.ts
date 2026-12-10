// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findSharerGroup } from "./find-sharer-group.js";

const group = (sharerId: string) => ({
  sharedByUserId: sharerId,
  sharedByDisplayName: "Anna",
  notes: [],
});

describe("findSharerGroup", () => {
  it("returns the group of the sharer with that id", () => {
    const groups = [group("user-1"), group("user-2")] as never;
    expect(findSharerGroup(groups, "user-2")).toBe(groups[1]);
  });

  it("returns null when that sharer no longer shares a note", () => {
    expect(findSharerGroup([group("user-1")] as never, "user-9")).toBeNull();
  });
});
