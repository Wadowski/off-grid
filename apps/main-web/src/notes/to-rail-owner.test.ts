// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toRailOwner } from "./to-rail-owner.js";

describe("toRailOwner", () => {
  it("keeps the personal owner and a family id", () => {
    expect(toRailOwner("personal")).toBe("personal");
    expect(toRailOwner("family-1")).toBe("family-1");
  });

  it("maps the shared owner to the personal owner, which is the only owner the API is asked for", () => {
    expect(toRailOwner("shared")).toBe("personal");
  });

  it("maps the to-do owner to the personal owner", () => {
    expect(toRailOwner("todo")).toBe("personal");
  });
});
