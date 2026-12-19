// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canShareList } from "./can-share-list.js";

describe("canShareList", () => {
  it("lets only a manager share the list", () => {
    expect(canShareList("manage")).toBe(true);
    expect(canShareList("edit")).toBe(false);
    expect(canShareList("view")).toBe(false);
    expect(canShareList(null)).toBe(false);
  });
});
