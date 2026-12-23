// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toListEventCalendars } from "./to-list-event-calendars.js";

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";
const OTHER_FAMILY_ID = "0c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f";

const calendar = (id: string, familyId: string | null, managedByModule: string | null = null) =>
  calendarSchema.parse({
    id,
    name: "Calendar",
    color: "teal",
    familyId,
    isDefault: false,
    managedByModule,
  });

const personal = calendar("1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b", null);
const family = calendar("3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d", FAMILY_ID);
const otherFamily = calendar("4c5d6e7f-8091-4a23-9d4e-3f4a5b6c7d8e", OTHER_FAMILY_ID);
const mealPlan = calendar("5d6e7f80-9112-4b34-8e5f-4a5b6c7d8e9f", FAMILY_ID, "food");

describe("toListEventCalendars", () => {
  const all = [personal, family, otherFamily, mealPlan];

  it("offers only personal calendars for a personal or non-member family list", () => {
    expect(toListEventCalendars(all, null)).toEqual([personal]);
  });

  it("offers only that family's calendars for a family list the user belongs to", () => {
    expect(toListEventCalendars(all, FAMILY_ID)).toEqual([family]);
  });

  it("offers nothing when the list's scope has no writable calendar", () => {
    expect(toListEventCalendars([personal, mealPlan], FAMILY_ID)).toEqual([]);
    expect(toListEventCalendars([family, otherFamily], null)).toEqual([]);
  });
});
