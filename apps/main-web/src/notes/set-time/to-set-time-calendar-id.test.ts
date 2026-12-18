// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { PERSONAL_OWNER, SHARED_OWNER } from "../constants.js";
import { toSetTimeCalendarId } from "./to-set-time-calendar-id.js";

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";
const OTHER_FAMILY_ID = "0c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f";

const personalDefault = calendarSchema.parse({
  id: "1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b",
  name: "Mine",
  color: "teal",
  familyId: null,
  isDefault: true,
  managedByModule: null,
});

const personalExtra = calendarSchema.parse({
  id: "2a3b4c5d-6e7f-4081-9b2c-1d2e3f4a5b6c",
  name: "Work",
  color: "amber",
  familyId: null,
  isDefault: false,
  managedByModule: null,
});

const familyDefault = calendarSchema.parse({
  id: "3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d",
  name: "Family",
  color: "rose",
  familyId: FAMILY_ID,
  isDefault: true,
  managedByModule: null,
});

const otherFamilyDefault = calendarSchema.parse({
  id: "4c5d6e7f-8091-4a23-9d4e-3f4a5b6c7d8e",
  name: "Other family",
  color: "blue",
  familyId: OTHER_FAMILY_ID,
  isDefault: true,
  managedByModule: null,
});

describe("toSetTimeCalendarId", () => {
  it("picks the person's default personal calendar for their own personal note", () => {
    const calendars = [familyDefault, personalExtra, personalDefault];

    expect(toSetTimeCalendarId(calendars, PERSONAL_OWNER)).toBe(personalDefault.id);
  });

  it("picks the default calendar of the family for a family note", () => {
    const calendars = [personalDefault, otherFamilyDefault, familyDefault];

    expect(toSetTimeCalendarId(calendars, FAMILY_ID)).toBe(familyDefault.id);
  });

  it("gives a sharee of a note owned by someone else their own default personal calendar", () => {
    const calendars = [familyDefault, personalExtra, personalDefault];

    expect(toSetTimeCalendarId(calendars, SHARED_OWNER)).toBe(personalDefault.id);
  });

  it("falls back to the first calendar of the scope when no default matches", () => {
    expect(toSetTimeCalendarId([personalExtra, familyDefault], PERSONAL_OWNER)).toBe(
      personalExtra.id,
    );
    expect(toSetTimeCalendarId([personalDefault], FAMILY_ID)).toBe(personalDefault.id);
  });

  it("returns an empty id when there are no calendars", () => {
    expect(toSetTimeCalendarId([], PERSONAL_OWNER)).toBe("");
  });
});
