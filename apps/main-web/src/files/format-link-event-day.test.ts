// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatLinkEventDay } from "./format-link-event-day.js";

describe("formatLinkEventDay", () => {
  it("shows the weekday, month and day of the date", () => {
    expect(formatLinkEventDay("2026-11-20", "en-US")).toBe("Friday, November 20");
  });
});
