// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotificationRowSkeleton } from "./notification-row-skeleton.js";

describe("NotificationRowSkeleton", () => {
  it.each(["full", "compact"] as const)(
    "renders a %s row with one icon shape and three text lines",
    (density) => {
      const { container } = render(<NotificationRowSkeleton density={density} />);

      expect(screen.getByTestId("notification-row-skeleton")).toBeInTheDocument();
      expect(container.querySelectorAll(".og-skeleton")).toHaveLength(4);
    },
  );
});
