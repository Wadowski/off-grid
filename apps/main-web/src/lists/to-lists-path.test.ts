// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListsPath } from "./to-lists-path.js";

describe("toListsPath", () => {
  it("builds the path of a view", () => {
    expect(toListsPath({ view: "general" })).toBe("/lists/general");
  });

  it("adds the list id and encodes the segments", () => {
    expect(toListsPath({ view: "family-1", listId: "a b" })).toBe("/lists/family-1/a%20b");
  });

  it("falls back to all lists", () => {
    expect(toListsPath({})).toBe("/lists/all");
  });
});
