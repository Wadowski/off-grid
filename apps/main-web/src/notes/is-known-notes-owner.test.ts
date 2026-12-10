// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isKnownNotesOwner } from "./is-known-notes-owner.js";

describe("isKnownNotesOwner", () => {
  it("accepts the personal owner", () => {
    expect(isKnownNotesOwner("personal", [])).toBe(true);
  });

  it("accepts the shared owner that holds the notes shared with the person", () => {
    expect(isKnownNotesOwner("shared", [])).toBe(true);
  });

  it("accepts the to-do owner that lists the open items of the person's notes", () => {
    expect(isKnownNotesOwner("todo", [])).toBe(true);
  });

  it("accepts a family the person belongs to", () => {
    expect(isKnownNotesOwner("family-1", ["family-1"])).toBe(true);
  });

  it("rejects a family the person does not belong to", () => {
    expect(isKnownNotesOwner("family-9", ["family-1"])).toBe(false);
  });
});
