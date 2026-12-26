// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminSectionSkeleton } from "./admin-section-skeleton.js";

describe("AdminSectionSkeleton", () => {
  it("frames its content under a caption-height header shape and hides every shape", () => {
    const { container } = render(
      <AdminSectionSkeleton>
        <span className="content-marker" />
      </AdminSectionSkeleton>,
    );

    expect(container.querySelector("section")).not.toBeNull();
    expect(container.querySelector(".content-marker")).not.toBeNull();
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(1);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
