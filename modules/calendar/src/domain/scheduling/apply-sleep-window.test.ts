// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applySleepWindow } from "./apply-sleep-window.js";

const slot = (rawStart: string, durationMinutes = 15, timeZone = "UTC") => {
  const { startsAt, endsAt } = applySleepWindow(new Date(rawStart), durationMinutes, timeZone);
  return [startsAt.toISOString(), endsAt.toISOString()];
};

describe("applySleepWindow", () => {
  it.each([
    ["keeps a start before the window", "2026-05-10T21:59:00Z", "2026-05-10T21:59:00.000Z"],
    ["keeps a start at the end of the window", "2026-05-10T07:00:00Z", "2026-05-10T07:00:00.000Z"],
    ["moves a start at the window start", "2026-05-10T22:00:00Z", "2026-05-10T21:45:00.000Z"],
    ["moves an early morning start", "2026-05-10T06:59:00Z", "2026-05-09T21:45:00.000Z"],
    ["moves a start after midnight", "2026-05-10T03:30:00Z", "2026-05-09T21:45:00.000Z"],
    ["crosses a month boundary", "2026-06-01T00:00:00Z", "2026-05-31T21:45:00.000Z"],
    ["crosses a year boundary", "2027-01-01T02:00:00Z", "2026-12-31T21:45:00.000Z"],
  ])("%s", (_name, rawStart, expected) => {
    expect(slot(rawStart)[0]).toBe(expected);
  });

  it("ends a moved slot when the window starts", () => {
    expect(slot("2026-05-10T03:30:00Z", 45)).toEqual([
      "2026-05-09T21:15:00.000Z",
      "2026-05-09T22:00:00.000Z",
    ]);
  });

  it.each([
    ["spring forward", "2027-03-28T04:00:00Z", "2027-03-27T20:45:00.000Z"],
    ["fall back", "2026-10-25T05:00:00Z", "2026-10-24T19:45:00.000Z"],
  ])("applies the window in local wall time across %s", (_name, rawStart, expected) => {
    expect(slot(rawStart, 15, "Europe/Warsaw")[0]).toBe(expected);
  });

  it("starts at the end of the window before when the step outlasts the waking day", () => {
    expect(slot("2026-05-10T03:00:00Z", 960)).toEqual([
      "2026-05-08T07:00:00.000Z",
      "2026-05-08T23:00:00.000Z",
    ]);
  });

  it("refuses an unknown time zone", () => {
    expect(() => slot("2026-05-10T03:00:00Z", 15, "Mars/Olympus")).toThrow(RangeError);
  });
});
