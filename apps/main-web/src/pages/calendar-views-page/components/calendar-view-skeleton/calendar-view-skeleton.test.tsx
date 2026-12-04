// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CalendarViewSkeleton } from "./calendar-view-skeleton.js";

describe("CalendarViewSkeleton", () => {
  it("renders the agenda skeleton for the agenda view", () => {
    render(<CalendarViewSkeleton view="agenda" phone narrow />);

    expect(screen.getByTestId("calendar-agenda-skeleton")).toHaveAttribute("role", "status");
  });

  it("renders the day skeleton for the day view", () => {
    render(<CalendarViewSkeleton view="day" phone={false} narrow={false} />);

    expect(screen.getByTestId("calendar-day-skeleton")).toBeInTheDocument();
  });

  it("renders the week skeleton for the week view", () => {
    render(<CalendarViewSkeleton view="week" phone={false} narrow />);

    expect(screen.getByTestId("calendar-week-skeleton")).toBeInTheDocument();
  });

  it("renders the month skeleton for the month view", () => {
    render(<CalendarViewSkeleton view="month" phone narrow />);

    expect(screen.getByTestId("calendar-month-skeleton")).toBeInTheDocument();
  });

  it("renders a single status region with no visible loading text", () => {
    render(<CalendarViewSkeleton view="month" phone={false} narrow={false} />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.queryByText("Loading events")).not.toBeInTheDocument();
  });
});
