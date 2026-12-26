// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { calendarMealPlanReminderDueV1 } from "./calendar-meal-plan-reminder-due-v1.js";

const eventId = "00000000-0000-4000-8000-000000000001";
const userId = "00000000-0000-4000-8000-000000000002";

describe("calendarMealPlanReminderDueV1", () => {
  it("accepts the event and user ids", () => {
    expect(calendarMealPlanReminderDueV1.schema.safeParse({ eventId, userId }).success).toBe(true);
  });

  it("rejects a title", () => {
    expect(
      calendarMealPlanReminderDueV1.schema.safeParse({ eventId, userId, title: "Dinner" }).success,
    ).toBe(false);
  });
});
