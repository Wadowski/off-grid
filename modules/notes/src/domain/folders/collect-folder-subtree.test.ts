// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderRow } from "../../../test/folder-row.js";
import { collectFolderSubtree } from "./collect-folder-subtree.js";

describe("collectFolderSubtree", () => {
  it("returns the folder first, then its descendants, and leaves out other folders", () => {
    const folders = [
      folderRow("root", null),
      folderRow("child", "root"),
      folderRow("grandchild", "child"),
      folderRow("other", null),
    ];

    expect(collectFolderSubtree(folders, "root").map((folder) => folder.folderId)).toEqual([
      "root",
      "child",
      "grandchild",
    ]);
  });
});
