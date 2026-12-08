// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderRow } from "../../../test/folder-row.js";
import { folderSubtreeHeight } from "./folder-subtree-height.js";

describe("folderSubtreeHeight", () => {
  it("is zero for a folder without children", () => {
    expect(folderSubtreeHeight([folderRow("leaf", null)], "leaf")).toBe(0);
  });

  it("counts the deepest level below the folder", () => {
    const folders = [
      folderRow("root", null),
      folderRow("child", "root"),
      folderRow("grandchild", "child"),
      folderRow("sibling", "root"),
    ];

    expect(folderSubtreeHeight(folders, "root")).toBe(2);
  });
});
