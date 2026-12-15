// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { EventFormValues } from "../types.js";
import { hasUnsavedEventChanges } from "./has-unsaved-event-changes.js";

const baseline: EventFormValues = {
  title: "",
  calendarId: "cal-1",
  isAllDay: false,
  startDate: "2026-05-01",
  startTime: "09:00",
  endDate: "2026-05-01",
  endTime: "10:00",
  location: "",
  description: "",
  reminderOffsetsMinutes: [],
  guestUserIds: [],
};

const changed = (patch: Partial<EventFormValues>): EventFormValues => ({ ...baseline, ...patch });

describe("hasUnsavedEventChanges", () => {
  it("is clean when nothing differs from the starting values", () => {
    expect(hasUnsavedEventChanges(baseline, baseline, [], 0)).toBe(false);
  });

  it("is dirty after a text or time field changes", () => {
    expect(hasUnsavedEventChanges(changed({ title: "Dentist" }), baseline, [], 0)).toBe(true);
    expect(hasUnsavedEventChanges(changed({ startTime: "11:00" }), baseline, [], 0)).toBe(true);
  });

  it("is dirty after a reminder or a guest changes", () => {
    expect(hasUnsavedEventChanges(changed({ reminderOffsetsMinutes: [15] }), baseline, [], 0)).toBe(
      true,
    );
    expect(hasUnsavedEventChanges(changed({ guestUserIds: ["u-2"] }), baseline, [], 0)).toBe(true);
  });

  it("ignores guests that were already on the event when it opened", () => {
    const withGuest = changed({ guestUserIds: ["u-2"] });

    expect(hasUnsavedEventChanges(withGuest, withGuest, ["u-2"], 0)).toBe(false);
  });

  it("is dirty while a link is picked but not yet saved", () => {
    expect(hasUnsavedEventChanges(baseline, baseline, [], 1)).toBe(true);
  });
});
