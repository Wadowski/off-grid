// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderDepth } from "./folder-depth.js";
import { folderRow } from "../../../test/folder-row.js";
import { toFolderIndex } from "./to-folder-index.js";

describe("folderDepth", () => {
  it("counts a root folder as depth one and each level below it as one more", () => {
    const folders = toFolderIndex([
      folderRow("root", null),
      folderRow("child", "root"),
      folderRow("grandchild", "child"),
    ]);

    expect(folderDepth(folders, "root")).toBe(1);
    expect(folderDepth(folders, "grandchild")).toBe(3);
  });
});
