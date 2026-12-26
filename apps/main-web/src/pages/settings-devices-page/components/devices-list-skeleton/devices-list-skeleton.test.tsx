// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DevicesListSkeleton } from "./devices-list-skeleton.js";

describe("DevicesListSkeleton", () => {
  it("renders one status group with the devices test id and one row per device slot", () => {
    const { container } = render(<DevicesListSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("settings-devices-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(6);
  });
});
