// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UpdateSectionSkeleton } from "./update-section-skeleton.js";

describe("UpdateSectionSkeleton", () => {
  it("renders one status group with the update test id covering the versions, actions and nightly rows", () => {
    const { container } = render(<UpdateSectionSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("admin-update-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(8);
  });
});
