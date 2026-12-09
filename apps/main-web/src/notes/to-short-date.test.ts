// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toShortDate } from "./to-short-date.js";

describe("toShortDate", () => {
  it("formats the date as a short month and day in the given locale", () => {
    expect(toShortDate("2026-10-26T12:00:00Z", "en-US")).toBe("Oct 26");
  });
});
