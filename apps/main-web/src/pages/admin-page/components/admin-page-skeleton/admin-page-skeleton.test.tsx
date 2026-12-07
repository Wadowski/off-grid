// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminPageSkeleton } from "./admin-page-skeleton.js";

describe("AdminPageSkeleton", () => {
  it("renders one status group with the admin test id around every section", () => {
    const { container } = render(<AdminPageSkeleton />);

    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByTestId("admin-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll("section")).toHaveLength(4);
  });
});
