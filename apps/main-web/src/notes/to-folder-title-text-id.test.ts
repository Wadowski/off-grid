// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFolderTitleTextId } from "./to-folder-title-text-id.js";

describe("toFolderTitleTextId", () => {
  it("maps each smart view to its title key", () => {
    expect(toFolderTitleTextId("all")).toBe("notes.rail.allNotes");
    expect(toFolderTitleTextId("pinned")).toBe("notes.rail.pinned");
    expect(toFolderTitleTextId("archived")).toBe("notes.rail.archived");
    expect(toFolderTitleTextId("trash")).toBe("notes.rail.trash");
  });

  it("returns null for a folder id", () => {
    expect(toFolderTitleTextId("9b1f0c2e-0000-4000-8000-000000000001")).toBeNull();
  });
});
