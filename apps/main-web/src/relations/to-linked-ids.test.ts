// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkedIds } from "./to-linked-ids.js";
import type { EntityLinkRecord } from "./types.js";

const link = (end: object) => ({ id: "link", end }) as unknown as EntityLinkRecord;

describe("toLinkedIds", () => {
  it("collects the ids of the ends of the given type and skips the other kinds", () => {
    const ids = toLinkedIds(
      [
        link({ type: "calendar-event", id: "e1", title: "Dentist" }),
        link({ type: "file", id: "f1", title: "Plan.pdf", isFolder: false }),
        link({ type: "calendar-event", id: "e2", title: "Lunch" }),
      ],
      "calendar-event",
    );

    expect([...ids]).toEqual(["e1", "e2"]);
  });

  it("collects note ends when asked for notes", () => {
    const ids = toLinkedIds(
      [
        link({ type: "note", id: "n1", title: "Packing" }),
        link({ type: "file", id: "f1", title: "Plan.pdf", isFolder: false }),
      ],
      "note",
    );

    expect([...ids]).toEqual(["n1"]);
  });

  it("returns an empty set when there are no links", () => {
    expect(toLinkedIds([], "file").size).toBe(0);
  });
});
