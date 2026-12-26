// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminEmailSkeleton } from "./admin-email-skeleton.js";

describe("AdminEmailSkeleton", () => {
  it("keeps the real field labels and shows skeleton options, inputs and buttons inside one status group", () => {
    const { container } = render(<AdminEmailSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("admin-email-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Email address")).toBeInTheDocument();
    expect(screen.getByText("App password")).toBeInTheDocument();
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(8);
  });
});
