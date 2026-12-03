// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { motionKindForDateChange } from "./motion-kind-for-date-change.js";

describe("motionKindForDateChange", () => {
  it("slides forward for a later date and backward for an earlier one", () => {
    expect(motionKindForDateChange("2026-03-10", "2026-03-11")).toBe("date-next");
    expect(motionKindForDateChange("2026-03-10", "2026-02-28")).toBe("date-previous");
    expect(motionKindForDateChange("2026-12-31", "2027-01-01")).toBe("date-next");
  });

  it("has no motion when the date is the same", () => {
    expect(motionKindForDateChange("2026-03-10", "2026-03-10")).toBeUndefined();
  });
});
