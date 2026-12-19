// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canShareList } from "./can-share-list.js";

describe("canShareList", () => {
  it("lets an owner or a family member with full access share the list", () => {
    expect(canShareList("manage")).toBe(true);
  });

  it("does not let a viewer or an editor of a shared list share it on", () => {
    expect(canShareList("view")).toBe(false);
    expect(canShareList("edit")).toBe(false);
  });
});
