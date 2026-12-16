// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotificationsEmptyState } from "./notifications-empty-state.js";

describe("NotificationsEmptyState", () => {
  it("shows the bell icon above the text on the page layout", () => {
    const { container } = render(<NotificationsEmptyState layout="page" />);

    expect(container.querySelector('[data-icon="notifications_none"]')).not.toBeNull();
    expect(screen.getByTestId("notifications-empty-state")).toHaveTextContent(
      "You are all caught up",
    );
  });

  it("shows the text without an icon, aligned to the start, on the sheet layout", () => {
    const { container } = render(<NotificationsEmptyState layout="sheet" />);

    expect(container.querySelector("[data-icon]")).toBeNull();
    expect(screen.getByTestId("notifications-empty-state").style.textAlign).toBe("start");
  });
});
