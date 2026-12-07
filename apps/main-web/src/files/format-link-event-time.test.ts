// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatLinkEventTime } from "./format-link-event-time.js";

describe("formatLinkEventTime", () => {
  it("shows the clock time in the time zone of the person", () => {
    expect(formatLinkEventTime("2026-11-20T09:00:00.000Z", "Europe/Warsaw", "en-US")).toBe(
      "10:00 AM",
    );
  });
});
