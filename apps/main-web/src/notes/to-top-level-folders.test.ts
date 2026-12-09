// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTopLevelFolders } from "./to-top-level-folders.js";
import type { NoteFolder } from "./types.js";

const folder = (id: string, parentId: string | null) => ({ id, parentId }) as unknown as NoteFolder;

describe("toTopLevelFolders", () => {
  it("keeps folders without a parent and folders whose parent is not listed", () => {
    const result = toTopLevelFolders([
      folder("a", null),
      folder("b", "a"),
      folder("c", "missing"),
    ]);
    expect(result.map((item) => item.id)).toEqual(["a", "c"]);
  });
});
