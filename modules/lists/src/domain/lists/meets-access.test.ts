// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { meetsAccess } from "./meets-access.js";

describe("meetsAccess", () => {
  it("orders view below edit below manage", () => {
    expect(meetsAccess("view", "view")).toBe(true);
    expect(meetsAccess("view", "edit")).toBe(false);
    expect(meetsAccess("edit", "edit")).toBe(true);
    expect(meetsAccess("edit", "manage")).toBe(false);
    expect(meetsAccess("manage", "manage")).toBe(true);
  });

  it("refuses when there is no access", () => {
    expect(meetsAccess(null, "view")).toBe(false);
  });
});
