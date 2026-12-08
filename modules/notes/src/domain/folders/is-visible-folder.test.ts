// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { folderRow } from "../../../test/folder-row.js";
import { isVisibleFolder } from "./is-visible-folder.js";
import { toFolderIndex } from "./to-folder-index.js";

describe("isVisibleFolder", () => {
  const trashedAt = new Date("2026-02-01T00:00:00Z");

  it("hides a trashed folder", () => {
    const folders = toFolderIndex([folderRow("root", null, trashedAt)]);

    expect(isVisibleFolder(folders, "root")).toBe(false);
  });

  it("hides a live folder under a trashed ancestor", () => {
    const folders = toFolderIndex([
      folderRow("root", null, trashedAt),
      folderRow("child", "root"),
    ]);

    expect(isVisibleFolder(folders, "child")).toBe(false);
  });

  it("shows a live folder whose ancestors are all live", () => {
    const folders = toFolderIndex([folderRow("root", null), folderRow("child", "root")]);

    expect(isVisibleFolder(folders, "child")).toBe(true);
  });

  it("hides a folder that is not in the index", () => {
    expect(isVisibleFolder(toFolderIndex([]), "missing")).toBe(false);
  });
});
