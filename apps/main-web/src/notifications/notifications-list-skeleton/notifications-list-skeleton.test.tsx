// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotificationsListSkeleton } from "./notifications-list-skeleton.js";

describe("NotificationsListSkeleton", () => {
  it("renders one busy status group with three full rows on the page", () => {
    const { container } = render(<NotificationsListSkeleton layout="page" />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("notifications-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByTestId("notification-row-skeleton")).toHaveLength(3);
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(14);
  });

  it("renders five compact rows in the sheet layout", () => {
    render(<NotificationsListSkeleton layout="sheet" />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getAllByTestId("notification-row-skeleton")).toHaveLength(5);
  });
});
