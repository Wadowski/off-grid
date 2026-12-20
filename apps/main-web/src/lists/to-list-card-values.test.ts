// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListCardLabel } from "./to-list-card-label.js";
import { toListCardValues } from "./to-list-card-values.js";
import type { ListSummary } from "./types.js";

const list = (overrides: Partial<ListSummary> = {}): ListSummary => ({
  id: "l1" as ListSummary["id"],
  ownerUserId: "u1",
  ownerFamilyId: null,
  title: "Groceries",
  listType: "shopping",
  archived: false,
  deletedAt: null,
  version: 1,
  createdAt: "2026-12-18T10:00:00.000Z",
  updatedAt: "2026-12-18T11:00:00.000Z",
  itemCount: 5,
  checkedCount: 2,
  sharedWithCount: 1,
  mentions: [],
  ...overrides,
});

describe("toListCardValues", () => {
  it("shows progress and the sharing indicator", () => {
    expect(toListCardValues(list())).toEqual({
      updatedAt: new Date("2026-12-18T11:00:00.000Z"),
      progress: { done: 2, total: 5 },
      shared: true,
    });
  });

  it("shows no progress for a list without items and no sharing indicator when not shared", () => {
    const values = toListCardValues(list({ itemCount: 0, checkedCount: 0, sharedWithCount: 0 }));

    expect(values.progress).toBeNull();
    expect(values.shared).toBe(false);
  });
});

describe("toListCardLabel", () => {
  it("has no label for a personal list so the card shows Personal", () => {
    expect(toListCardLabel(list(), [])).toBeNull();
  });

  it("names the family of a family list", () => {
    expect(
      toListCardLabel(list({ ownerUserId: null, ownerFamilyId: "f1" }), [
        { id: "f1", name: "Kowalski" },
      ]),
    ).toBe("Kowalski");
  });
});
