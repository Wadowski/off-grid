// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolveMemberServings } from "./resolve-member-servings.js";

const assignee = (userId: string, servings: number | null) => ({
  userId,
  displayName: null,
  servings,
});

describe("resolveMemberServings", () => {
  it.each([
    ["the member's own number", [assignee("ann", 2.5), assignee("ben", 3)], 2.5],
    ["one when the member has no number", [assignee("ann", null)], 1],
    ["one when the meal names nobody", [], 1],
  ])("gives %s", (_name, assignees, expected) => {
    expect(resolveMemberServings(assignees, "ann")).toBe(expected);
  });
});
