// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toAssigneeRequests } from "./to-assignee-requests.js";

const ANNA = "9a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";

describe("toAssigneeRequests", () => {
  it("keeps the servings and leaves out a cleared override", () => {
    expect(toAssigneeRequests({ [ANNA]: "0.5" })).toEqual([{ userId: ANNA, servings: 0.5 }]);
    expect(toAssigneeRequests({ [ANNA]: "" })).toEqual([{ userId: ANNA }]);
    expect(toAssigneeRequests({})).toEqual([]);
  });

  it("refuses servings the server would not take", () => {
    for (const servings of ["0", "-1", "1001", "0.125", "two"]) {
      expect(toAssigneeRequests({ [ANNA]: servings })).toBeUndefined();
    }
  });
});
