// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toOwnerLabel } from "./to-owner-label.js";

const families = [{ id: "fam-1", name: "Kowalski" }];

describe("toOwnerLabel", () => {
  it("returns no family name for the personal owner", () => {
    expect(toOwnerLabel("personal", families)).toBeNull();
  });

  it("returns the family name for a family owner", () => {
    expect(toOwnerLabel("fam-1", families)).toBe("Kowalski");
  });

  it("returns no name for an owner that is not in the list", () => {
    expect(toOwnerLabel("fam-x", families)).toBeNull();
  });
});
