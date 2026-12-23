// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FamilySummary } from "../../types.js";
import { toMemberListFamilyId } from "./to-member-list-family-id.js";

const families = [{ id: "f1" }] as unknown as FamilySummary[];

describe("toMemberListFamilyId", () => {
  it("keeps the family of a list the person is a member of", () => {
    expect(toMemberListFamilyId("f1", families)).toBe("f1");
  });

  it("gives no family for a personal list or a family the person is not in", () => {
    expect(toMemberListFamilyId(null, families)).toBeNull();
    expect(toMemberListFamilyId("f2", families)).toBeNull();
  });
});
