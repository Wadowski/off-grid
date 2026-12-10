// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMobileBackTarget } from "./to-mobile-back-target.js";

const folders = [
  { id: "folder-1", name: "Recipes" },
  { id: "family-folder-1", name: "Groceries" },
] as never;

describe("toMobileBackTarget", () => {
  it("returns to a personal folder and labels it with its name", () => {
    expect(toMobileBackTarget("personal", "folder-1", folders)).toEqual({
      to: "/notes/personal/folder-1",
      label: { kind: "folder", name: "Recipes" },
    });
  });

  it("returns to a family folder of the family that owns the note", () => {
    expect(toMobileBackTarget("family-1", "family-folder-1", folders)).toEqual({
      to: "/notes/family-1/family-folder-1",
      label: { kind: "folder", name: "Groceries" },
    });
  });

  it("returns to the All Notes smart view", () => {
    expect(toMobileBackTarget("personal", "all", folders)).toEqual({
      to: "/notes/personal/all",
      label: { kind: "smartView", textId: "notes.rail.allNotes" },
    });
  });

  it("returns to the Pinned and Archived smart views", () => {
    expect(toMobileBackTarget("personal", "pinned", folders).label).toEqual({
      kind: "smartView",
      textId: "notes.rail.pinned",
    });
    expect(toMobileBackTarget("personal", "archived", folders).label).toEqual({
      kind: "smartView",
      textId: "notes.rail.archived",
    });
  });

  it("returns to the shared notes of the person who shared them", () => {
    expect(toMobileBackTarget("shared", "sharer-1", folders)).toEqual({
      to: "/notes/shared/sharer-1",
      label: null,
    });
  });
});
