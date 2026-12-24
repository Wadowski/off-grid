// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toWritableCalendars } from "./to-writable-calendars.js";
import type { Calendar } from "./types.js";

const calendar = (name: string, managedByModule: string | null) =>
  ({ name, managedByModule }) as Calendar;

describe("toWritableCalendars", () => {
  it("leaves out the calendars that the system manages", () => {
    const writable = toWritableCalendars([calendar("Mine", null), calendar("Meal plan", "food")]);

    expect(writable.map(({ name }) => name)).toEqual(["Mine"]);
  });
});
