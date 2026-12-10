// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canShareNote } from "./can-share-note.js";

describe("canShareNote", () => {
  it("lets the owner of a personal note share it", () => {
    expect(canShareNote("manage", false)).toBe(true);
  });

  it("lets a family member share a family note, which the server reports as edit", () => {
    expect(canShareNote("edit", true)).toBe(true);
  });

  it("does not let a personal note editor share the note", () => {
    expect(canShareNote("edit", false)).toBe(false);
  });

  it("does not let a reader share a family note", () => {
    expect(canShareNote("view", true)).toBe(false);
  });
});
