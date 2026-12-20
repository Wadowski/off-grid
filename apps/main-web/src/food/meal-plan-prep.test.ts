// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { overduePrepLabels, planStart } from "./meal-plan-prep.js";

const start = planStart("2026-03-02", "07:00");

describe("overduePrepLabels", () => {
  it("reports a prep step whose lead time has passed", () => {
    const now = new Date(start.getTime() - 1 * 60 * 60 * 1000);

    expect(
      overduePrepLabels([{ prepLeadTimeMinutes: 120, prepLabel: "Proof dough" }], start, now),
    ).toEqual(["Proof dough"]);
  });

  it("does not report a prep step that still has time", () => {
    const now = new Date(start.getTime() - 3 * 60 * 60 * 1000);

    expect(
      overduePrepLabels([{ prepLeadTimeMinutes: 120, prepLabel: "Proof dough" }], start, now),
    ).toEqual([]);
  });

  it("ignores steps without a lead time", () => {
    expect(
      overduePrepLabels(
        [{ prepLeadTimeMinutes: null, prepLabel: null }],
        start,
        new Date(start.getTime() + 60_000),
      ),
    ).toEqual([]);
  });
});
