// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  systemCalendarRowsFor,
  type SystemCalendarRegistration,
} from "./system-resource-registry.js";

const REGISTRATION: SystemCalendarRegistration = {
  defaultName: "Meal plan",
  spec: {
    key: "food.meal-plan-calendar",
    owningModule: "food",
    entityType: "calendar",
    scope: "user",
    displayNameKey: "calendar.systemResource.mealPlan",
    policy: { deletable: false, renamable: false, manualItemsAllowed: false },
  },
};

describe("systemCalendarRowsFor", () => {
  it("builds one row per user-scoped registration for a user", () => {
    expect(systemCalendarRowsFor([REGISTRATION], "user", { userId: "u1" })).toEqual([
      {
        systemKey: "food.meal-plan-calendar",
        managedByModule: "food",
        policy: REGISTRATION.spec.policy,
        name: "Meal plan",
        userId: "u1",
        familyId: null,
      },
    ]);
  });

  it("builds no rows for a family owner when only user-scoped specs are registered", () => {
    expect(systemCalendarRowsFor([REGISTRATION], "family", { familyId: "f1" })).toEqual([]);
  });

  it("builds no rows when the registry is empty", () => {
    expect(systemCalendarRowsFor([], "user", { userId: "u1" })).toEqual([]);
  });
});
