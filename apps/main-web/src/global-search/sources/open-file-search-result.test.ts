// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { SearchResultItem } from "../types.js";
import { openFileSearchResult } from "./open-file-search-result.js";

const itemWith = (target: SearchResultItem["target"]): SearchResultItem => ({
  sourceId: "files",
  key: "files:x",
  title: "x",
  subtitle: null,
  iconKind: "pdf",
  target,
});

describe("openFileSearchResult", () => {
  it("navigates to the file route for a file", () => {
    const navigateTo = vi.fn();
    openFileSearchResult(itemWith({ kind: "file", driveId: "d1", fileId: "f1" }), {
      openEvent: vi.fn(),
      navigateTo,
    });
    expect(navigateTo).toHaveBeenCalledWith("/files/d1/file/f1");
  });

  it("navigates to the folder route for a folder", () => {
    const navigateTo = vi.fn();
    openFileSearchResult(itemWith({ kind: "folder", driveId: "d1", folderId: "g1" }), {
      openEvent: vi.fn(),
      navigateTo,
    });
    expect(navigateTo).toHaveBeenCalledWith("/files/d1/folder/g1");
  });
});
