// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toVersionDateLabel } from "./to-version-date-label.js";

describe("toVersionDateLabel", () => {
  it("shows the day with a short month name", () => {
    expect(toVersionDateLabel("2026-12-18T12:00:00.000Z")).toBe("Dec 18, 2026");
  });
});
