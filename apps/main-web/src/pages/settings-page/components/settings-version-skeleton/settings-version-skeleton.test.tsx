// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SettingsVersionSkeleton } from "./settings-version-skeleton.js";

describe("SettingsVersionSkeleton", () => {
  it("renders one status group with the version test id holding a single caption-height line", () => {
    const { container } = render(<SettingsVersionSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("settings-version-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(1);
  });
});
