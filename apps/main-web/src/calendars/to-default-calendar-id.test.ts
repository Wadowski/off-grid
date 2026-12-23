// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toDefaultCalendarId } from "./to-default-calendar-id.js";

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";

const calendar = (id: string, familyId: string | null, isDefault: boolean) =>
  calendarSchema.parse({
    id,
    name: "Calendar",
    color: "teal",
    familyId,
    isDefault,
    managedByModule: null,
  });

const personalExtra = calendar("2a3b4c5d-6e7f-4081-9b2c-1d2e3f4a5b6c", null, false);
const personalDefault = calendar("1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b", null, true);
const familyDefault = calendar("3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d", FAMILY_ID, true);

describe("toDefaultCalendarId", () => {
  const all = [personalExtra, familyDefault, personalDefault];

  it("picks the default calendar of the family", () => {
    expect(toDefaultCalendarId(all, FAMILY_ID)).toBe(familyDefault.id);
  });

  it("picks the personal default without a family", () => {
    expect(toDefaultCalendarId(all, null)).toBe(personalDefault.id);
  });

  it("falls back to a calendar of the scope, then to the first one", () => {
    expect(toDefaultCalendarId([familyDefault, personalExtra], null)).toBe(personalExtra.id);
    expect(toDefaultCalendarId([personalDefault], FAMILY_ID)).toBe(personalDefault.id);
  });

  it("returns an empty id without calendars", () => {
    expect(toDefaultCalendarId([], null)).toBe("");
  });
});
