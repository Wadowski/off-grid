// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BREADCRUMBS_SKELETON_WIDTHS } from "./constants.js";
import { BreadcrumbsSkeleton } from "./breadcrumbs-skeleton.js";

describe("BreadcrumbsSkeleton", () => {
  it("is a busy status with the stable test id and draws one line per crumb placeholder", () => {
    const { container } = render(<BreadcrumbsSkeleton />);

    const status = screen.getByTestId("files-breadcrumbs-skeleton");
    expect(status).toHaveAttribute("role", "status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(
      BREADCRUMBS_SKELETON_WIDTHS.length,
    );
  });
});
