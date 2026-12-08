// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canMoveNote } from "./can-move-note.js";

describe("canMoveNote", () => {
  it("lets the owner move a personal note", () => {
    expect(canMoveNote("manage", null)).toBe(true);
  });

  it("lets a family member move a family note", () => {
    expect(canMoveNote("edit", "family-home")).toBe(true);
  });

  it("refuses a sharee with edit access to a personal note", () => {
    expect(canMoveNote("edit", null)).toBe(false);
  });

  it("refuses a sharee with view access", () => {
    expect(canMoveNote("view", null)).toBe(false);
  });
});
