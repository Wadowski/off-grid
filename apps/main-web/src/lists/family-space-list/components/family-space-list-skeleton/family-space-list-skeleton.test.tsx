// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FamilySpaceListSkeleton } from "./family-space-list-skeleton.js";

describe("FamilySpaceListSkeleton", () => {
  it("renders one status group with the family spaces test id and three cards of six shapes each", () => {
    const { container } = render(<FamilySpaceListSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("family-spaces-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(18);
  });
});
