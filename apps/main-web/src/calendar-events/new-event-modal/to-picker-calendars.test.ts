// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { Calendar } from "../../calendars/types.js";
import { toPickerCalendars } from "./to-picker-calendars.js";
import type { EditingEvent } from "./types.js";

const calendars = [
  { id: "work", managedByModule: null },
  { id: "meals", managedByModule: "food" },
] as Calendar[];

const editing = (calendarId: string, isMealPlanEvent = false) =>
  ({ eventId: "event", initialValues: { calendarId }, isMealPlanEvent }) as EditingEvent;

const idsOf = (offered: readonly Calendar[]) => offered.map(({ id }) => id);

describe("toPickerCalendars", () => {
  it("offers no system calendar for a new event", () => {
    expect(idsOf(toPickerCalendars(calendars, undefined))).toEqual(["work"]);
  });

  it("keeps the system calendar an edited event is already in", () => {
    expect(idsOf(toPickerCalendars(calendars, editing("meals")))).toEqual(["work", "meals"]);
  });

  it("offers only its own calendar for a meal plan event", () => {
    expect(idsOf(toPickerCalendars(calendars, editing("meals", true)))).toEqual(["meals"]);
  });
});
