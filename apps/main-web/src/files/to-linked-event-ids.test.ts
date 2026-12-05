// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkedEventIds } from "./to-linked-event-ids.js";
import type { FileLink } from "./types.js";

const link = (end: object) => ({ id: "link", end }) as unknown as FileLink;

describe("toLinkedEventIds", () => {
  it("collects the ids of the linked events and skips the other kinds", () => {
    const ids = toLinkedEventIds([
      link({ type: "calendar-event", id: "e1", title: "Dentist" }),
      link({ type: "file", id: "f1", title: "Plan.pdf", isFolder: false }),
      link({ type: "calendar-event", id: "e2", title: "Lunch" }),
    ]);

    expect([...ids]).toEqual(["e1", "e2"]);
  });

  it("returns an empty set when there are no links", () => {
    expect(toLinkedEventIds([]).size).toBe(0);
  });
});
