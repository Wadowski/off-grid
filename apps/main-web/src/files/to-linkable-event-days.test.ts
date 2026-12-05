// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkableEventDays } from "./to-linkable-event-days.js";
import type { LinkableEvent } from "./types.js";

const event = (id: string, startsAt: string, overrides: Partial<LinkableEvent> = {}) =>
  ({
    id,
    title: `Event ${id}`,
    startsAt,
    isAllDay: false,
    startDate: null,
    ...overrides,
  }) as unknown as LinkableEvent;

describe("toLinkableEventDays", () => {
  it("groups the events by day and keeps their order", () => {
    const days = toLinkableEventDays(
      [
        event("a", "2026-11-20T09:00:00.000Z"),
        event("b", "2026-11-20T15:00:00.000Z"),
        event("c", "2026-11-21T09:00:00.000Z"),
      ],
      new Set(),
      "UTC",
    );

    expect(
      days.map((day) => ({ date: day.date, ids: day.rows.map((row) => row.event.id) })),
    ).toEqual([
      { date: "2026-11-20", ids: ["a", "b"] },
      { date: "2026-11-21", ids: ["c"] },
    ]);
  });

  it("uses the time zone of the person to pick the day", () => {
    const days = toLinkableEventDays(
      [event("a", "2026-11-20T23:30:00.000Z")],
      new Set(),
      "Europe/Warsaw",
    );

    expect(days.map((day) => day.date)).toEqual(["2026-11-21"]);
  });

  it("places an all-day event on its own start date", () => {
    const days = toLinkableEventDays(
      [event("a", "2026-11-19T23:00:00.000Z", { isAllDay: true, startDate: "2026-11-20" })],
      new Set(),
      "Europe/Warsaw",
    );

    expect(days.map((day) => day.date)).toEqual(["2026-11-20"]);
  });

  it("marks the events that are already linked", () => {
    const days = toLinkableEventDays(
      [event("a", "2026-11-20T09:00:00.000Z"), event("b", "2026-11-20T10:00:00.000Z")],
      new Set(["b"]),
      "UTC",
    );

    expect(days[0]?.rows.map((row) => row.linked)).toEqual([false, true]);
  });

  it("returns no days for no events", () => {
    expect(toLinkableEventDays([], new Set(), "UTC")).toEqual([]);
  });
});
