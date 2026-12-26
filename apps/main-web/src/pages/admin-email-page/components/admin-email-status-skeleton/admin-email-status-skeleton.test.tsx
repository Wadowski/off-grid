// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminEmailStatusSkeleton } from "./admin-email-status-skeleton.js";

describe("AdminEmailStatusSkeleton", () => {
  it("renders one status group with the status test id and a status card of shapes", () => {
    const { container } = render(<AdminEmailStatusSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("admin-email-status-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(3);
  });
});
