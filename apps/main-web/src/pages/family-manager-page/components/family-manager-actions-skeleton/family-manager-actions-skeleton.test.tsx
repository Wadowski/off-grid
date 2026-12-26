// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FamilyManagerActionsSkeleton } from "./family-manager-actions-skeleton.js";

describe("FamilyManagerActionsSkeleton", () => {
  it("renders one status group with two button-sized shapes", () => {
    const { container } = render(<FamilyManagerActionsSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("family-manager-actions-skeleton")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(2);
  });
});
