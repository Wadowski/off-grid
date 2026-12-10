// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatTodoDueDate } from "./format-todo-due-date.js";

describe("formatTodoDueDate", () => {
  it("shows the calendar day it was given, without a time zone shift", () => {
    expect(formatTodoDueDate("2026-12-20", "en-GB")).toBe("20 Dec");
    expect(formatTodoDueDate("2026-01-01", "en-GB")).toBe("1 Jan");
  });
});
