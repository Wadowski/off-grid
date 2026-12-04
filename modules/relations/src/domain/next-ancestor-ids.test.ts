// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkableFileRow } from "../types.js";
import { nextAncestorIds } from "./next-ancestor-ids.js";

const row = (fileId: string, parentId: string | null): LinkableFileRow => ({
  fileId,
  name: fileId,
  isFolder: true,
  parentId,
  deletedAt: null,
});

describe("nextAncestorIds", () => {
  it("returns the parents not loaded yet, once each", () => {
    const level = [row("b", "p"), row("c", "q")];
    const loaded = new Map([["a", row("a", "p")]]);

    expect(nextAncestorIds(level, loaded)).toEqual(["p", "q"]);
  });

  it("skips parents already loaded and files without a parent", () => {
    const level = [row("a", "p"), row("p", null)];
    const loaded = new Map(level.map((item) => [item.fileId, item]));

    expect(nextAncestorIds(level, loaded)).toEqual([]);
  });
});
