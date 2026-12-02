// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalendarListSkeleton } from "./calendar-list-skeleton.js";

describe("CalendarListSkeleton", () => {
  it("renders one status group with the calendars test id", () => {
    render(<CalendarListSkeleton />);

    expect(screen.getByTestId("calendars-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });
});
