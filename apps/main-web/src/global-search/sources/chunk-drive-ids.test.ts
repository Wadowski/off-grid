// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { chunkDriveIds } from "./chunk-drive-ids.js";

describe("chunkDriveIds", () => {
  it("splits the drive ids into batches of the given size, keeping their order", () => {
    expect(chunkDriveIds(["a", "b", "c", "d", "e"], 2)).toEqual([["a", "b"], ["c", "d"], ["e"]]);
  });

  it("returns no batches when there are no drives", () => {
    expect(chunkDriveIds([], 10)).toEqual([]);
  });
});
