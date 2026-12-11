// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { en } from "./catalogs/en.js";

describe("notes action message catalog", () => {
  it("has a non-empty label for every note menu action", () => {
    const labels = Object.values(en.notes.actions.menu);
    expect(labels.length).toBe(8);
    for (const label of labels) {
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it("has a non-empty toast for every successful note action", () => {
    const toasts = [
      en.notes.actions.pinned,
      en.notes.actions.unpinned,
      en.notes.actions.archived,
      en.notes.actions.unarchived,
      en.notes.actions.moved,
      en.notes.actions.movedToOwner,
      en.notes.actions.trashed,
      en.notes.actions.restored,
      en.notes.actions.purged,
      en.notes.folder.created,
      en.notes.folder.renamed,
      en.notes.folder.trashed,
    ];
    for (const toast of toasts) {
      expect(toast.length).toBeGreaterThan(0);
    }
  });
});
