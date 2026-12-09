// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveEndAccess } from "./resolve-end-access.js";

describe("resolveEndAccess", () => {
  it("gives the owner the owner level whatever a grant says", () => {
    expect(resolveEndAccess(true, null)).toBe("owner");
    expect(resolveEndAccess(true, "view")).toBe("owner");
  });

  it("gives a grantee the level of the grant", () => {
    expect(resolveEndAccess(false, "view")).toBe("view");
    expect(resolveEndAccess(false, "edit")).toBe("edit");
  });

  it("gives nothing without ownership or a grant", () => {
    expect(resolveEndAccess(false, null)).toBeNull();
  });
});
