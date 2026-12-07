// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DriveSwitcherSkeleton } from "./drive-switcher-skeleton.js";

describe("DriveSwitcherSkeleton", () => {
  it("is a busy status with the stable test id and one hidden loading label", () => {
    render(<DriveSwitcherSkeleton />);

    const status = screen.getByTestId("drive-switcher-skeleton");
    expect(status).toHaveAttribute("role", "status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("Loading…");
  });
});
