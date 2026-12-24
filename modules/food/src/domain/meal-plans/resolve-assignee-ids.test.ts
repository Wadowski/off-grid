// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveAssigneeIds } from "./resolve-assignee-ids.js";

const personal = { userId: "anna", familyId: null } as const;
const family = { userId: null, familyId: "smiths" } as const;

describe("resolveAssigneeIds", () => {
  it("gives a personal item its owner only", () => {
    expect(resolveAssigneeIds(personal, [], ["anna", "ben"])).toEqual(["anna"]);
  });

  it("means every current member when a family item has no assignees", () => {
    expect(resolveAssigneeIds(family, [], ["anna", "ben"])).toEqual(["anna", "ben"]);
  });

  it("keeps only the assigned people who are still members", () => {
    expect(resolveAssigneeIds(family, ["ben", "gone"], ["anna", "ben"])).toEqual(["ben"]);
  });

  it("means nobody, not everyone, when every assignee has left", () => {
    expect(resolveAssigneeIds(family, ["gone"], ["anna", "ben"])).toEqual([]);
  });
});
