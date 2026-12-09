// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toOwnerScope } from "./to-owner-scope.js";

describe("toOwnerScope", () => {
  it("maps the personal owner to the personal scope without a family", () => {
    expect(toOwnerScope("personal")).toEqual({ scope: "personal" });
  });

  it("maps a family id to the family scope with that family", () => {
    expect(toOwnerScope("family-1")).toEqual({ scope: "family", familyId: "family-1" });
  });
});
