// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toDueOnDate } from "./to-due-on-date.js";
import { toDueOnDay } from "./to-due-on-day.js";

describe("toDueOnDate and toDueOnDay", () => {
  it("keeps the calendar day through a round trip", () => {
    expect(toDueOnDay(toDueOnDate("2026-12-20"))).toBe("2026-12-20");
    expect(toDueOnDay(toDueOnDate("2028-02-29"))).toBe("2028-02-29");
  });

  it("stores the day at UTC midnight", () => {
    expect(toDueOnDate("2026-12-20").toISOString()).toBe("2026-12-20T00:00:00.000Z");
  });
});
