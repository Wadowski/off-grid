// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrashSkeleton } from "./trash-skeleton.js";

describe("TrashSkeleton", () => {
  it("is a busy status with the stable test id and one hidden loading label", () => {
    const { container } = render(<TrashSkeleton phone={false} />);

    const status = screen.getByTestId("trash-skeleton");
    expect(status).toHaveAttribute("role", "status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("Loading…");
    expect(container.querySelectorAll(".og-skeleton").length).toBeGreaterThan(0);
  });
});
