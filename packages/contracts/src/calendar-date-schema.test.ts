// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { calendarDateSchema } from "./calendar-date-schema.js";

describe("calendarDateSchema", () => {
  const schema = calendarDateSchema();

  it("accepts a real calendar day in YYYY-MM-DD form", () => {
    expect(schema.safeParse("2026-12-20").success).toBe(true);
    expect(schema.safeParse("2028-02-29").success).toBe(true);
  });

  it("rejects a day that does not exist", () => {
    expect(schema.safeParse("2026-02-30").success).toBe(false);
    expect(schema.safeParse("2027-02-29").success).toBe(false);
    expect(schema.safeParse("2026-13-01").success).toBe(false);
  });

  it("rejects a bad format", () => {
    expect(schema.safeParse("20-12-2026").success).toBe(false);
    expect(schema.safeParse("2026-1-5").success).toBe(false);
    expect(schema.safeParse("2026-12-20T00:00:00Z").success).toBe(false);
  });

  it("uses the messages a caller passes in", () => {
    const custom = calendarDateSchema({ format: "bad form", day: "no such day" });
    const badFormat = custom.safeParse("20-12-2026");
    const badDay = custom.safeParse("2026-02-30");
    expect(badFormat.success ? undefined : badFormat.error.issues[0]?.message).toBe("bad form");
    expect(badDay.success ? undefined : badDay.error.issues[0]?.message).toBe("no such day");
  });
});
